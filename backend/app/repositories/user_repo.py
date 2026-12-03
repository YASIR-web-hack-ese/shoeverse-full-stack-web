from typing import Optional
import uuid
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload
from app.models.user import Customer, User
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, User)

    def get_by_email(self, email: str) -> Optional[User]:
        stmt = (
            select(User)
            .options(joinedload(User.customer_profile))
            .where(func.lower(User.email) == email.lower())
        )
        return self.db.scalar(stmt)

    def get_by_id_with_customer(self, user_id: uuid.UUID) -> Optional[User]:
        stmt = (
            select(User)
            .options(joinedload(User.customer_profile))
            .where(User.id == user_id)
        )
        return self.db.scalar(stmt)

    def get_by_google_id(self, google_id: str) -> Optional[User]:
        stmt = (
            select(User)
            .options(joinedload(User.customer_profile))
            .where(User.google_id == google_id)
        )
        return self.db.scalar(stmt)

    def list_users(self, search: Optional[str] = None) -> list[User]:
        stmt = select(User).order_by(User.created_at.desc())
        if search:
            pattern = f"%{search.strip()}%"
            stmt = stmt.where(
                User.email.ilike(pattern)
                | User.first_name.ilike(pattern)
                | User.last_name.ilike(pattern)
            )
        return list(self.db.scalars(stmt).all())


class CustomerRepository(BaseRepository[Customer]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Customer)

    def get_by_user_id(self, user_id: uuid.UUID) -> Optional[Customer]:
        stmt = select(Customer).where(Customer.user_id == user_id)
        return self.db.scalar(stmt)

    def count_customers(self) -> int:
        return self.db.scalar(select(func.count(Customer.id))) or 0
