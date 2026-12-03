import uuid
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api.v1.deps import require_admin
from app.core.database import get_db
from app.models.user import User
from app.schemas.catalog import BrandCreate, BrandOut, BrandUpdate
from app.schemas.common import MessageResponse
from app.services.catalog_service import CatalogService

router = APIRouter(prefix="/brands", tags=["Brands"])


@router.get("", response_model=list[BrandOut])
def list_brands(db: Session = Depends(get_db)) -> list[BrandOut]:
    return CatalogService(db).list_brands()


@router.get("/{brand_id}", response_model=BrandOut)
def get_brand(brand_id: uuid.UUID, db: Session = Depends(get_db)) -> BrandOut:
    return CatalogService(db).get_brand(brand_id)


@router.post("", response_model=BrandOut, status_code=status.HTTP_201_CREATED)
def create_brand(
    payload: BrandCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> BrandOut:
    return CatalogService(db).create_brand(payload)


@router.patch("/{brand_id}", response_model=BrandOut)
def update_brand(
    brand_id: uuid.UUID,
    payload: BrandUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> BrandOut:
    return CatalogService(db).update_brand(brand_id, payload)


@router.delete("/{brand_id}", response_model=MessageResponse)
def delete_brand(
    brand_id: uuid.UUID,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> MessageResponse:
    CatalogService(db).delete_brand(brand_id)
    return MessageResponse(message="Brand deleted successfully")
