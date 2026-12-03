from typing import Generic, Optional, Type, TypeVar
import uuid
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.database import Base

ModelT = TypeVar("ModelT", bound=Base)


class BaseRepository(Generic[ModelT]):
    """Generic SQLAlchemy repository providing common CRUD primitives."""

    def __init__(self, db: Session, model: Type[ModelT]) -> None:
        self.db = db
        self.model = model

    def get_by_id(self, entity_id: uuid.UUID) -> Optional[ModelT]:
        stmt = select(self.model).where(self.model.id == entity_id)
        return self.db.scalar(stmt)

    def list_all(self) -> list[ModelT]:
        return list(self.db.scalars(select(self.model)).all())

    def add(self, instance: ModelT) -> ModelT:
        self.db.add(instance)
        self.db.flush()
        return instance

    def delete(self, instance: ModelT) -> None:
        self.db.delete(instance)
        self.db.flush()
