from typing import Optional
import uuid
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload, selectinload
from app.models.catalog import Product
from app.models.commerce import Cart, CartItem, Order, OrderItem, Payment, Review, Wishlist
from app.models.user import Customer
from app.repositories.base import BaseRepository


class CartRepository(BaseRepository[Cart]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Cart)

    def get_by_customer_id(self, customer_id: uuid.UUID) -> Optional[Cart]:
        stmt = (
            select(Cart)
            .options(
                selectinload(Cart.items).joinedload(CartItem.product).selectinload(Product.images),
                selectinload(Cart.items).joinedload(CartItem.size),
            )
            .where(Cart.customer_id == customer_id)
            .execution_options(populate_existing=True)
        )
        return self.db.scalar(stmt)

    def get_item(self, cart_id: uuid.UUID, item_id: uuid.UUID) -> Optional[CartItem]:
        return self.db.scalar(
            select(CartItem).where(CartItem.id == item_id, CartItem.cart_id == cart_id)
        )

    def get_item_by_product_size(
        self, cart_id: uuid.UUID, product_id: uuid.UUID, size_id: uuid.UUID
    ) -> Optional[CartItem]:
        return self.db.scalar(
            select(CartItem).where(
                CartItem.cart_id == cart_id,
                CartItem.product_id == product_id,
                CartItem.size_id == size_id,
            )
        )


class WishlistRepository(BaseRepository[Wishlist]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Wishlist)

    def list_by_customer(self, customer_id: uuid.UUID) -> list[Wishlist]:
        stmt = (
            select(Wishlist)
            .options(joinedload(Wishlist.product).selectinload(Product.images))
            .where(Wishlist.customer_id == customer_id)
            .order_by(Wishlist.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get_by_customer_and_product(
        self, customer_id: uuid.UUID, product_id: uuid.UUID
    ) -> Optional[Wishlist]:
        return self.db.scalar(
            select(Wishlist).where(
                Wishlist.customer_id == customer_id,
                Wishlist.product_id == product_id,
            )
        )


class OrderRepository(BaseRepository[Order]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Order)

    def _base_order_query(self):
        return select(Order).options(
            joinedload(Order.customer).joinedload(Customer.user),
            selectinload(Order.items).joinedload(OrderItem.product).selectinload(Product.images),
            selectinload(Order.items).joinedload(OrderItem.size),
            selectinload(Order.payments),
        )

    def get_detail_by_id(self, order_id: uuid.UUID) -> Optional[Order]:
        stmt = self._base_order_query().where(Order.id == order_id)
        return self.db.scalar(stmt)

    def get_by_order_number(self, order_number: str) -> Optional[Order]:
        stmt = self._base_order_query().where(Order.order_number == order_number)
        return self.db.scalar(stmt)

    def list_by_customer(self, customer_id: uuid.UUID) -> list[Order]:
        stmt = (
            self._base_order_query()
            .where(Order.customer_id == customer_id)
            .order_by(Order.created_at.desc())
        )
        return list(self.db.scalars(stmt).unique().all())

    def list_all_orders(self, status: Optional[str] = None) -> list[Order]:
        stmt = self._base_order_query().order_by(Order.created_at.desc())
        if status:
            stmt = stmt.where(Order.status == status)
        return list(self.db.scalars(stmt).unique().all())

    def count_all(self) -> int:
        return self.db.scalar(select(func.count(Order.id))) or 0


class ReviewRepository(BaseRepository[Review]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Review)

    def list_by_product(self, product_id: uuid.UUID) -> list[Review]:
        stmt = (
            select(Review)
            .options(joinedload(Review.customer).joinedload(Customer.user))
            .where(Review.product_id == product_id)
            .order_by(Review.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get_by_customer_and_product(
        self, customer_id: uuid.UUID, product_id: uuid.UUID
    ) -> Optional[Review]:
        return self.db.scalar(
            select(Review).where(
                Review.customer_id == customer_id,
                Review.product_id == product_id,
            )
        )
