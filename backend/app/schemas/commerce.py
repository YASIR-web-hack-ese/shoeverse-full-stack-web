from datetime import datetime
from decimal import Decimal
from typing import Literal, Optional
import uuid
from pydantic import BaseModel, EmailStr, Field
from app.schemas.catalog import ProductImageOut, SizeOut
from app.schemas.common import AddressSchema, ORMBase


class CartItemAddRequest(BaseModel):
    product_id: uuid.UUID
    size_id: uuid.UUID
    quantity: int = Field(default=1, ge=1, le=20)


class CartItemUpdateRequest(BaseModel):
    quantity: int = Field(..., ge=0, le=20)


class CartProductSummary(ORMBase):
    id: uuid.UUID
    name: str
    slug: str
    price: Decimal
    discount_price: Optional[Decimal] = None
    stock_quantity: int
    images: list[ProductImageOut] = []


class CartItemOut(ORMBase):
    id: uuid.UUID
    product_id: uuid.UUID
    size_id: uuid.UUID
    quantity: int
    product: CartProductSummary
    size: SizeOut
    unit_price: Decimal = Decimal("0.00")
    line_total: Decimal = Decimal("0.00")


class CartOut(ORMBase):
    id: uuid.UUID
    items: list[CartItemOut] = []
    subtotal: Decimal = Decimal("0.00")
    total_items: int = 0


class WishlistAddRequest(BaseModel):
    product_id: uuid.UUID


class WishlistItemOut(ORMBase):
    id: uuid.UUID
    product_id: uuid.UUID
    created_at: datetime
    product: CartProductSummary


class CheckoutRequest(BaseModel):
    shipping_address: AddressSchema
    billing_address: Optional[AddressSchema] = None
    payment_method: Literal["card", "apple_pay", "google_pay", "cod"] = "card"


class OrderStatusUpdateRequest(BaseModel):
    status: Optional[Literal["pending", "processing", "shipped", "delivered", "cancelled"]] = None
    payment_status: Optional[Literal["pending", "paid", "failed", "refunded"]] = None


class OrderItemOut(ORMBase):
    id: uuid.UUID
    product_id: uuid.UUID
    size_id: uuid.UUID
    quantity: int
    price: Decimal
    product_name: str = ""
    product_slug: str = ""
    product_image: Optional[str] = None
    size_label: str = ""


class PaymentOut(ORMBase):
    id: uuid.UUID
    payment_method: str
    transaction_id: Optional[str] = None
    amount: Decimal
    status: str
    created_at: datetime


class OrderOut(ORMBase):
    id: uuid.UUID
    customer_id: uuid.UUID
    order_number: str
    total_amount: Decimal
    status: str
    payment_status: str
    shipping_address: Optional[dict] = None
    created_at: datetime
    items: list[OrderItemOut] = []
    payments: list[PaymentOut] = []
    customer_email: Optional[str] = None
    customer_name: Optional[str] = None


class ReviewCreateRequest(BaseModel):
    product_id: uuid.UUID
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=3, max_length=2000)


class ReviewOut(ORMBase):
    id: uuid.UUID
    product_id: uuid.UUID
    customer_id: uuid.UUID
    rating: int
    comment: str
    created_at: datetime
    reviewer_name: str = "Verified Buyer"
    reviewer_avatar: Optional[str] = None


class AdminDashboardStatsOut(BaseModel):
    total_revenue: Decimal
    total_orders: int
    total_customers: int
    total_products: int
    low_stock_products: int
    pending_orders: int
    revenue_by_day: list[dict]
    orders_by_status: dict[str, int]
    top_brands: list[dict]
    top_products: list[dict]


class SalesReportOut(BaseModel):
    total_revenue: Decimal
    paid_orders_count: int
    average_order_value: Decimal
    brand_breakdown: list[dict]
    category_breakdown: list[dict]
    recent_transactions: list[dict]


class AdminUserOut(ORMBase):
    id: uuid.UUID
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime


class AdminUserUpdateRequest(BaseModel):
    role: Optional[Literal["customer", "admin"]] = None
    is_active: Optional[bool] = None
