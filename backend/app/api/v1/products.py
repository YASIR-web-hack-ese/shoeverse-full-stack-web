from decimal import Decimal
from typing import Optional
import uuid
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.api.v1.deps import require_admin
from app.core.database import get_db
from app.models.user import User
from app.schemas.catalog import (
    ColorCreate,
    ColorOut,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    SizeCreate,
    SizeOut,
)
from app.schemas.common import MessageResponse, PaginatedResponse
from app.services.catalog_service import CatalogService

router = APIRouter(tags=["Products & Attributes"])


@router.get("/products", response_model=PaginatedResponse[ProductOut])
def list_products(
    search: Optional[str] = Query(default=None),
    brand_id: Optional[list[uuid.UUID]] = Query(default=None),
    brand_slug: Optional[str] = Query(default=None),
    category_id: Optional[list[uuid.UUID]] = Query(default=None),
    category_slug: Optional[str] = Query(default=None),
    gender: Optional[str] = Query(default=None),
    min_price: Optional[Decimal] = Query(default=None, ge=0),
    max_price: Optional[Decimal] = Query(default=None, ge=0),
    size_type: Optional[str] = Query(default=None),
    size_name: Optional[str] = Query(default=None),
    color_id: Optional[uuid.UUID] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    is_new_arrival: Optional[bool] = Query(default=None),
    is_trending: Optional[bool] = Query(default=None),
    in_stock: Optional[bool] = Query(default=None),
    sort: str = Query(default="newest", pattern="^(newest|price_asc|price_desc|featured|rating)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=100),
    db: Session = Depends(get_db),
) -> PaginatedResponse[ProductOut]:
    return CatalogService(db).list_products(
        search=search,
        brand_ids=brand_id,
        brand_slug=brand_slug,
        category_ids=category_id,
        category_slug=category_slug,
        gender=gender,
        min_price=min_price,
        max_price=max_price,
        size_type=size_type,
        size_name=size_name,
        color_id=color_id,
        featured=featured,
        is_new_arrival=is_new_arrival,
        is_trending=is_trending,
        in_stock=in_stock,
        sort=sort,
        page=page,
        page_size=page_size,
    )


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)) -> ProductOut:
    return CatalogService(db).get_product(product_id)


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ProductOut:
    return CatalogService(db).create_product(payload)


@router.patch("/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: uuid.UUID,
    payload: ProductUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ProductOut:
    return CatalogService(db).update_product(product_id, payload)


@router.delete("/products/{product_id}", response_model=MessageResponse)
def delete_product(
    product_id: uuid.UUID,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> MessageResponse:
    CatalogService(db).delete_product(product_id)
    return MessageResponse(message="Product deleted successfully")


@router.get("/sizes", response_model=list[SizeOut])
def list_sizes(
    size_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
) -> list[SizeOut]:
    return CatalogService(db).list_sizes(size_type=size_type)


@router.post("/sizes", response_model=SizeOut, status_code=status.HTTP_201_CREATED)
def create_size(
    payload: SizeCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> SizeOut:
    return CatalogService(db).create_size(payload)


@router.get("/colors", response_model=list[ColorOut])
def list_colors(db: Session = Depends(get_db)) -> list[ColorOut]:
    return CatalogService(db).list_colors()


@router.post("/colors", response_model=ColorOut, status_code=status.HTTP_201_CREATED)
def create_color(
    payload: ColorCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> ColorOut:
    return CatalogService(db).create_color(payload)
