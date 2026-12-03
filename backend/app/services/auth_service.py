from typing import Optional
import uuid
import httpx
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.core.exceptions import (
    BadRequestException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
    UnauthorizedException,
)
from app.core.security import create_access_token, hash_password, verify_password
from app.models.commerce import Cart
from app.models.user import Customer, User
from app.repositories.commerce_repo import CartRepository
from app.repositories.user_repo import CustomerRepository, UserRepository
from app.schemas.auth import (
    GoogleOAuthRequest,
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
)

settings = get_settings()


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.user_repo = UserRepository(db)
        self.customer_repo = CustomerRepository(db)
        self.cart_repo = CartRepository(db)

    def _ensure_customer_and_cart(self, user: User) -> Customer:
        customer = self.customer_repo.get_by_user_id(user.id)
        if not customer:
            customer = Customer(user_id=user.id)
            self.customer_repo.add(customer)
        cart = self.cart_repo.get_by_customer_id(customer.id)
        if not cart:
            self.cart_repo.add(Cart(customer_id=customer.id))
        return customer

    def register(self, payload: RegisterRequest) -> TokenResponse:
        existing = self.user_repo.get_by_email(payload.email)
        if existing:
            raise ConflictException("An account with this email already exists")

        user = User(
            first_name=payload.first_name.strip(),
            last_name=payload.last_name.strip(),
            email=payload.email.lower().strip(),
            password_hash=hash_password(payload.password),
            phone=payload.phone,
            role="customer",
        )
        self.user_repo.add(user)
        self._ensure_customer_and_cart(user)
        self.db.commit()

        user_loaded = self.user_repo.get_by_id_with_customer(user.id)
        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(
            access_token=token,
            user=UserOut.model_validate(user_loaded),
        )

    def login(self, payload: LoginRequest) -> TokenResponse:
        user = self.user_repo.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedException("Invalid email or password")
        if not user.is_active:
            raise ForbiddenException("Account is deactivated")

        self._ensure_customer_and_cart(user)
        self.db.commit()
        user_loaded = self.user_repo.get_by_id_with_customer(user.id)
        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(
            access_token=token,
            user=UserOut.model_validate(user_loaded),
        )

    async def google_oauth(self, payload: GoogleOAuthRequest) -> TokenResponse:
        google_sub: Optional[str] = None
        email: Optional[str] = None
        first_name = payload.first_name or "ShoeVerse"
        last_name = payload.last_name or "Member"
        avatar = payload.avatar

        if payload.id_token:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    "https://oauth2.googleapis.com/tokeninfo",
                    params={"id_token": payload.id_token},
                )
            if resp.status_code != 200:
                raise UnauthorizedException("Invalid Google ID token")
            info = resp.json()
            if settings.GOOGLE_CLIENT_ID and info.get("aud") != settings.GOOGLE_CLIENT_ID:
                raise UnauthorizedException("Google token audience mismatch")
            google_sub = info.get("sub")
            email = info.get("email")
            first_name = info.get("given_name") or first_name
            last_name = info.get("family_name") or last_name
            avatar = info.get("picture") or avatar
        elif payload.access_token:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    headers={"Authorization": f"Bearer {payload.access_token}"},
                )
            if resp.status_code != 200:
                raise UnauthorizedException("Invalid Google access token")
            info = resp.json()
            google_sub = info.get("sub")
            email = info.get("email")
            first_name = info.get("given_name") or first_name
            last_name = info.get("family_name") or last_name
            avatar = info.get("picture") or avatar
        elif payload.email and not settings.GOOGLE_CLIENT_ID:
            # Explicit dev-only fallback when GOOGLE_CLIENT_ID is not configured
            email = payload.email
            google_sub = f"dev-google-{email.lower()}"
        else:
            raise BadRequestException("Google id_token or access_token is required")

        if not email:
            raise BadRequestException("Google account did not provide an email")

        user = (
            self.user_repo.get_by_google_id(google_sub)
            if google_sub
            else None
        ) or self.user_repo.get_by_email(email)

        if user:
            if google_sub and not user.google_id:
                user.google_id = google_sub
            if avatar and not user.avatar:
                user.avatar = avatar
        else:
            user = User(
                first_name=first_name,
                last_name=last_name,
                email=email.lower().strip(),
                google_id=google_sub,
                avatar=avatar,
                role="customer",
            )
            self.user_repo.add(user)

        if not user.is_active:
            raise ForbiddenException("Account is deactivated")

        self._ensure_customer_and_cart(user)
        self.db.commit()

        user_loaded = self.user_repo.get_by_id_with_customer(user.id)
        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(
            access_token=token,
            user=UserOut.model_validate(user_loaded),
        )

    def get_profile(self, user_id: uuid.UUID) -> UserOut:
        user = self.user_repo.get_by_id_with_customer(user_id)
        if not user:
            raise NotFoundException("User", str(user_id))
        return UserOut.model_validate(user)

    def update_profile(self, user_id: uuid.UUID, payload: ProfileUpdateRequest) -> UserOut:
        user = self.user_repo.get_by_id_with_customer(user_id)
        if not user:
            raise NotFoundException("User", str(user_id))

        if payload.first_name is not None:
            user.first_name = payload.first_name.strip()
        if payload.last_name is not None:
            user.last_name = payload.last_name.strip()
        if payload.phone is not None:
            user.phone = payload.phone
        if payload.avatar is not None:
            user.avatar = payload.avatar

        customer = self._ensure_customer_and_cart(user)
        if payload.shipping_address is not None:
            customer.shipping_address = payload.shipping_address.model_dump()
        if payload.billing_address is not None:
            customer.billing_address = payload.billing_address.model_dump()

        self.db.commit()
        updated = self.user_repo.get_by_id_with_customer(user_id)
        return UserOut.model_validate(updated)
