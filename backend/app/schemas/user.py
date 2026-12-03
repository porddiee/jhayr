from typing import Optional
from pydantic import BaseModel

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str
    institution: Optional[str] = "Department of Computer Engineering"

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    full_name: str
    role: str

class UserProfileResponse(BaseModel):
    id: str
    email: str
    full_name: str
    institution: str
    role: str
