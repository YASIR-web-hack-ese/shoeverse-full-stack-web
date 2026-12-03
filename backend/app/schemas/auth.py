from datetime import datetime
from typing import Optional
import uuid
from pydantic import BaseModel, EmailStr, Field
from app.schemas.common import AddressSchema, ORMBase


class RegisterRequest(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=30)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class GoogleOAuthRequest(BaseModel):
    id_token: Optional[str] = None
    access_token: Optional[str] = None
    # Optional fallback payload only used in local dev if Google token verification is not configured
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar: Optional[str] = None


class ProfileUpdateRequest(BaseModel):
    first_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    phone: Optional[str] = Field(default=None, max_length=30)
    avatar: Optional[str] = None
    shipping_address: Optional[AddressSchema] = None
    billing_address: Optional[AddressSchema] = None


class CustomerProfileOut(ORMBase):
    id: uuid.UUID
    shipping_address: Optional[dict] = None
    billing_address: Optional[dict] = None


class UserOut(ORMBase):
    id: uuid.UUID
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    avatar: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime
    customer_profile: Optional[CustomerProfileOut] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
