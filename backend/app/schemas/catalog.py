from datetime import datetime
from decimal import Decimal
from typing import Literal, Optional
import uuid
from pydantic import BaseModel, Field
from app.schemas.common import ORMBase


class BrandBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    slug: Optional[str] = Field(default=None, max_length=140)
    logo: Optional[str] = None
    description: Optional[str] = None


class BrandCreate(BrandBase):
    pass


class BrandUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    slug: Optional[str] = Field(default=None, max_length=140)
    logo: Optional[str] = None
    description: Optional[str] = None


class BrandOut(ORMBase):
    id: uuid.UUID
    name: str
    slug: str
    logo: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime
    product_count: int = 0


class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    slug: Optional[str] = Field(default=None, max_length=140)
    image: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    slug: Optional[str] = Field(default=None, max_length=140)
    image: Optional[str] = None


class CategoryOut(ORMBase):
    id: uuid.UUID
    name: str
    slug: str
    image: Optional[str] = None
    created_at: datetime
    product_count: int = 0


class SizeCreate(BaseModel):
    size_name: str = Field(..., min_length=1, max_length=20)
    size_type: Literal["US", "UK", "EU"]


class SizeOut(ORMBase):
    id: uuid.UUID
    size_name: str
    size_type: str


class ColorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    hex_code: str = Field(..., pattern=r"^#[0-9A-Fa-f]{6}$")


class ColorOut(ORMBase):
    id: uuid.UUID
    name: str
    hex_code: str


class ProductImageIn(BaseModel):
    image_url: str
    is_primary: bool = False


class ProductImageOut(ORMBase):
    id: uuid.UUID
    image_url: str
    is_primary: bool


class ProductSizeIn(BaseModel):
    size_id: uuid.UUID
    stock: int = Field(default=0, ge=0)


class ProductSizeOut(ORMBase):
    id: uuid.UUID
    size_id: uuid.UUID
    stock: int
    size: SizeOut


class ProductColorOut(ORMBase):
    id: uuid.UUID
    color_id: uuid.UUID
    color: ColorOut


class ProductCreate(BaseModel):
    brand_id: uuid.UUID
    category_id: uuid.UUID
    name: str = Field(..., min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    description: str = Field(..., min_length=5)
    price: Decimal = Field(..., gt=0)
    discount_price: Optional[Decimal] = Field(default=None, ge=0)
    gender: Literal["men", "women", "unisex", "kids"] = "unisex"
    stock_quantity: int = Field(default=0, ge=0)
    sku: str = Field(..., min_length=2, max_length=100)
    featured: bool = False
    is_new_arrival: bool = False
    is_trending: bool = False
    images: list[ProductImageIn] = []
    sizes: list[ProductSizeIn] = []
    color_ids: list[uuid.UUID] = []


class ProductUpdate(BaseModel):
    brand_id: Optional[uuid.UUID] = None
    category_id: Optional[uuid.UUID] = None
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    description: Optional[str] = None
    price: Optional[Decimal] = Field(default=None, gt=0)
    discount_price: Optional[Decimal] = Field(default=None, ge=0)
    gender: Optional[Literal["men", "women", "unisex", "kids"]] = None
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    sku: Optional[str] = Field(default=None, max_length=100)
    featured: Optional[bool] = None
    is_new_arrival: Optional[bool] = None
    is_trending: Optional[bool] = None
    images: Optional[list[ProductImageIn]] = None
    sizes: Optional[list[ProductSizeIn]] = None
    color_ids: Optional[list[uuid.UUID]] = None


class ProductSummaryBrand(ORMBase):
    id: uuid.UUID
    name: str
    slug: str
    logo: Optional[str] = None


class ProductSummaryCategory(ORMBase):
    id: uuid.UUID
    name: str
    slug: str


class ProductOut(ORMBase):
    id: uuid.UUID
    brand_id: uuid.UUID
    category_id: uuid.UUID
    name: str
    slug: str
    description: str
    price: Decimal
    discount_price: Optional[Decimal] = None
    gender: str
    stock_quantity: int
    sku: str
    featured: bool
    is_new_arrival: bool
    is_trending: bool
    created_at: datetime
    updated_at: datetime
    brand: ProductSummaryBrand
    category: ProductSummaryCategory
    images: list[ProductImageOut] = []
    product_sizes: list[ProductSizeOut] = []
    product_colors: list[ProductColorOut] = []
    average_rating: float = 0.0
    review_count: int = 0
