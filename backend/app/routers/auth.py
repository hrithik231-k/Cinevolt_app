from time import monotonic

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..dependencies import get_current_user
from ..models import User
from ..schemas import TokenResponse, UserCreate, UserLogin, UserRead, ChangePassword
from ..security import SESSION_COOKIE_NAME, create_access_token, hash_password, verify_password


router = APIRouter(prefix="/auth", tags=["auth"])

AUTH_WINDOW_SECONDS = 60
AUTH_MAX_ATTEMPTS = 10
DUMMY_PASSWORD_HASH = hash_password("dummy-auth-password-1234")
_auth_attempts: dict[str, list[float]] = {}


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
