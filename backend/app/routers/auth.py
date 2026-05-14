from time import monotonic

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..dependencies import get_current_user
from ..models import User
from ..schemas import (
    ChangePassword,
    ChangeUsername,
    ForgotPassword,
    ResetPassword,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserRead,
)
from ..security import SESSION_COOKIE_NAME, create_access_token, hash_password, verify_password

import secrets
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/auth", tags=["auth"])

AUTH_WINDOW_SECONDS = 60
AUTH_MAX_ATTEMPTS = 10
DUMMY_PASSWORD_HASH = hash_password("dummy-auth-password-1234")
_auth_attempts: dict[str, list[float]] = {}

# In-memory password reset token store (dev mode)
# In production, use a database table or Redis
_reset_tokens: dict[str, dict] = {}
RESET_TOKEN_EXPIRY_MINUTES = 15


def _no_store(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"
    response.headers["Pragma"] = "no-cache"


def _auth_throttle_key(request: Request, identifier: str) -> str:
    client_host = request.client.host if request.client else "unknown"
    return f"{client_host}:{identifier.strip().lower()}"


def _check_auth_throttle(key: str) -> None:
    now = monotonic()
    attempts = [timestamp for timestamp in _auth_attempts.get(key, []) if now - timestamp < AUTH_WINDOW_SECONDS]

    if len(attempts) >= AUTH_MAX_ATTEMPTS:
        _auth_attempts[key] = attempts
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many attempts. Try again shortly.",
        )

    attempts.append(now)
    _auth_attempts[key] = attempts


def _clear_auth_throttle(key: str) -> None:
    _auth_attempts.pop(key, None)


def _set_session_cookie(response: Response, token: str, remember_device: bool) -> None:
    settings = get_settings()
    max_age = settings.access_token_minutes * 60 if remember_device else None

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.environment == "production",
        samesite="lax",
        max_age=max_age,
        path="/",
    )


def _clear_session_cookie(response: Response) -> None:
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")


def _create_token_response(user: User, response: Response, remember_device: bool) -> TokenResponse:
    settings = get_settings()
    token = create_access_token(user.id, settings.secret_key, settings.access_token_minutes)
    _set_session_cookie(response, token, remember_device)
    return TokenResponse(access_token=token, user=user)


def _cleanup_expired_tokens() -> None:
    """Remove expired reset tokens from memory."""
    now = datetime.now(timezone.utc)
    expired = [code for code, data in _reset_tokens.items() if data["expires_at"] < now]
    for code in expired:
        del _reset_tokens[code]


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: UserCreate,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> TokenResponse:
    _no_store(response)
    throttle_key = _auth_throttle_key(request, payload.email)
    _check_auth_throttle(throttle_key)

    existing = db.scalar(
        select(User).where(or_(func.lower(User.username) == payload.username.lower(), User.email == payload.email))
    )
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Unable to create account with these details")

    user = User(
        username=payload.username,
        email=payload.email,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    _clear_auth_throttle(throttle_key)
    return _create_token_response(user, response, payload.remember_device)


@router.post("/login", response_model=TokenResponse)
def login(
    payload: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> TokenResponse:
    _no_store(response)
    throttle_key = _auth_throttle_key(request, payload.username_or_email)
    _check_auth_throttle(throttle_key)

    identifier = payload.username_or_email.strip()
    user = db.scalar(
        select(User).where(
            or_(func.lower(User.username) == identifier.lower(), User.email == identifier.lower())
        )
    )

    password_hash = user.hashed_password if user is not None else DUMMY_PASSWORD_HASH
    if not verify_password(payload.password, password_hash) or user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username/email or password")

    _clear_auth_throttle(throttle_key)
    return _create_token_response(user, response, payload.remember_device)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> None:
    _no_store(response)
    _clear_session_cookie(response)
    return None


@router.get("/me", response_model=UserRead)
def me(response: Response, current_user: User = Depends(get_current_user)) -> User:
    _no_store(response)
    return current_user


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    payload: ChangePassword,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    _no_store(response)

    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect"
        )

    if payload.current_password == payload.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from current password"
        )

    current_user.hashed_password = hash_password(payload.new_password)
    db.add(current_user)
    db.commit()

    return None


@router.post("/change-username", response_model=UserRead)
def change_username(
    payload: ChangeUsername,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    _no_store(response)

    new_username = payload.new_username

    if new_username.lower() == current_user.username.lower():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New username must be different from your current username"
        )

    existing = db.scalar(
        select(User).where(func.lower(User.username) == new_username.lower())
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This username is already taken"
        )

    current_user.username = new_username
    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return current_user


@router.post("/forgot-password")
def forgot_password(
    payload: ForgotPassword,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict:
    _no_store(response)
    throttle_key = _auth_throttle_key(request, payload.email)
    _check_auth_throttle(throttle_key)

    # Cleanup expired tokens
    _cleanup_expired_tokens()

    user = db.scalar(select(User).where(User.email == payload.email))

    # Always return success to prevent email enumeration
    success_message = "If an account with that email exists, a reset code has been generated."

    if user is None:
        return {"message": success_message}

    # Generate a 6-character alphanumeric reset code
    reset_code = secrets.token_hex(3).upper()  # e.g., "A1B2C3"
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=RESET_TOKEN_EXPIRY_MINUTES)

    # Store the token
    _reset_tokens[reset_code] = {
        "user_id": user.id,
        "email": user.email,
        "expires_at": expires_at,
    }

    settings = get_settings()
    if settings.environment == "development":
        # In dev mode, return the code directly (no email service)
        return {
            "message": success_message,
            "reset_code": reset_code,
            "expires_in_minutes": RESET_TOKEN_EXPIRY_MINUTES,
            "dev_note": "This code is only shown in development mode. In production, it would be sent via email.",
        }

    # In production, send email here
    # send_reset_email(user.email, reset_code)

    return {"message": success_message}


@router.post("/reset-password")
def reset_password(
    payload: ResetPassword,
    response: Response,
    db: Session = Depends(get_db),
) -> dict:
    _no_store(response)

    code = payload.token.strip().upper()
    token_data = _reset_tokens.get(code)

    if token_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code"
        )

    if token_data["expires_at"] < datetime.now(timezone.utc):
        del _reset_tokens[code]
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset code has expired. Please request a new one."
        )

    user = db.get(User, token_data["user_id"])
    if user is None:
        del _reset_tokens[code]
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code"
        )

    # Update password
    user.hashed_password = hash_password(payload.new_password)
    db.add(user)
    db.commit()

    # Invalidate the used token
    del _reset_tokens[code]

    return {"message": "Password has been reset successfully. You can now sign in with your new password."}
