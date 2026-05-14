import re

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


USERNAME_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
COMMON_PASSWORDS = {
    "password",
    "password123",
    "password1234",
    "12345678",
    "qwerty123",
    "letmein123",
}


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=80)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    remember_device: bool = False

    @field_validator("username")
    @classmethod
    def clean_username(cls, value: str) -> str:
        username = value.strip()
        if not USERNAME_RE.fullmatch(username):
            raise ValueError("Username must start with a letter or number and use only letters, numbers, dots, hyphens, or underscores")
        return username

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        email = value.strip().lower()
        if not EMAIL_RE.fullmatch(email):
            raise ValueError("Enter a valid email address")
        return email

    @model_validator(mode="after")
    def validate_password_strength(self) -> "UserCreate":
        password = self.password
        lowered = password.lower()
        email_name = self.email.split("@", 1)[0].lower()

        if password != password.strip():
            raise ValueError("Password cannot start or end with spaces")
        if lowered in COMMON_PASSWORDS:
            raise ValueError("Choose a less common password")
        if not any(char.isalpha() for char in password) or not any(char.isdigit() for char in password):
            raise ValueError("Password must include at least one letter and one number")
        if self.username.lower() in lowered or (len(email_name) >= 3 and email_name in lowered):
            raise ValueError("Password cannot contain your username or email name")

        return self


class UserLogin(BaseModel):
    username_or_email: str
    password: str
    remember_device: bool = False

    @field_validator("username_or_email")
    @classmethod
    def clean_identifier(cls, value: str) -> str:
        identifier = value.strip()
        if len(identifier) < 3:
            raise ValueError("Enter your username or email")
        return identifier


class ChangePassword(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value: str) -> str:
        password = value
        lowered = password.lower()

        if password != password.strip():
            raise ValueError("Password cannot start or end with spaces")
        if len(password) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if lowered in COMMON_PASSWORDS:
            raise ValueError("Choose a less common password")
        if not any(char.isalpha() for char in password) or not any(char.isdigit() for char in password):
            raise ValueError("Password must include at least one letter and one number")

        return value


class ChangeUsername(BaseModel):
    new_username: str = Field(min_length=3, max_length=80)

    @field_validator("new_username")
    @classmethod
    def clean_username(cls, value: str) -> str:
        username = value.strip()
        if not USERNAME_RE.fullmatch(username):
            raise ValueError("Username must start with a letter or number and use only letters, numbers, dots, hyphens, or underscores")
        return username


class ForgotPassword(BaseModel):
    email: str = Field(min_length=5, max_length=255)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        email = value.strip().lower()
        if not EMAIL_RE.fullmatch(email):
            raise ValueError("Enter a valid email address")
        return email


class ResetPassword(BaseModel):
    token: str = Field(min_length=1)
    new_password: str = Field(min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value: str) -> str:
        password = value
        lowered = password.lower()

        if password != password.strip():
            raise ValueError("Password cannot start or end with spaces")
        if len(password) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if lowered in COMMON_PASSWORDS:
            raise ValueError("Choose a less common password")
        if not any(char.isalpha() for char in password) or not any(char.isdigit() for char in password):
            raise ValueError("Password must include at least one letter and one number")

        return value


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead
