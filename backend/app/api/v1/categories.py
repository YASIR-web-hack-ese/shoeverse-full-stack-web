import uuid
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api.v1.deps import require_admin
from app.core.database import get_db
from app.models.user import User
from app.schemas.catalog import CategoryCreate, CategoryOut, CategoryUpdate
from app.schemas.common import MessageResponse
from app.services.catalog_service import CatalogService

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)) -> list[CategoryOut]:
    return CatalogService(db).list_categories()


@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: uuid.UUID, db: Session = Depends(get_db)) -> CategoryOut:
    return CatalogService(db).get_category(category_id)


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CategoryOut:
    return CatalogService(db).create_category(payload)


@router.patch("/{category_id}", response_model=CategoryOut)
def update_category(
    category_id: uuid.UUID,
    payload: CategoryUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CategoryOut:
    return CatalogService(db).update_category(category_id, payload)


@router.delete("/{category_id}", response_model=MessageResponse)
def delete_category(
    category_id: uuid.UUID,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> MessageResponse:
    CatalogService(db).delete_category(category_id)
    return MessageResponse(message="Category deleted successfully")
