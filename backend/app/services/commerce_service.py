from decimal import Decimal
import uuid
from sqlalchemy.orm import Session
from app.core.exceptions import BadRequestException, ForbiddenException, NotFoundException
from app.models.commerce import (
    Cart,
    CartItem,
    Order,
    OrderItem,
    Payment,
    Review,
    Wishlist,
)
from app.models.user import Customer, User
from app.repositories.catalog_repo import ProductRepository, SizeRepository
from app.repositories.commerce_repo import (
    CartRepository,
    OrderRepository,
    ReviewRepository,
    WishlistRepository,
)
from app.repositories.user_repo import CustomerRepository
from app.schemas.commerce import (
    CartItemAddRequest,
    CartItemOut,
    CartItemUpdateRequest,
    CartOut,
    CartProductSummary,
    CheckoutRequest,
    OrderItemOut,
    OrderOut,
    OrderStatusUpdateRequest,
    PaymentOut,
    ReviewCreateRequest,
    ReviewOut,
    WishlistAddRequest,
    WishlistItemOut,
)


class CommerceService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.customer_repo = CustomerRepository(db)
        self.product_repo = ProductRepository(db)
        self.size_repo = SizeRepository(db)
        self.cart_repo = CartRepository(db)
        self.wishlist_repo = WishlistRepository(db)
        self.order_repo = OrderRepository(db)
        self.review_repo = ReviewRepository(db)

    def _get_or_create_customer(self, user: User) -> Customer:
        customer = self.customer_repo.get_by_user_id(user.id)
        if not customer:
            customer = Customer(user_id=user.id)
            self.customer_repo.add(customer)
            self.db.flush()
        return customer

    def _get_or_create_cart(self, customer: Customer) -> Cart:
        cart = self.cart_repo.get_by_customer_id(customer.id)
        if not cart:
            cart = Cart(customer_id=customer.id)
            self.cart_repo.add(cart)
            self.db.flush()
            cart = self.cart_repo.get_by_customer_id(customer.id)
        return cart

    def _serialize_cart(self, cart: Cart) -> CartOut:
        items_out: list[CartItemOut] = []
        subtotal = Decimal("0.00")
        total_items = 0
        for item in cart.items:
            unit_price = item.product.discount_price or item.product.price
            line_total = unit_price * item.quantity
            subtotal += line_total
            total_items += item.quantity
            item_out = CartItemOut.model_validate(item)
            item_out.unit_price = unit_price
            item_out.line_total = line_total
            items_out.append(item_out)
        return CartOut(
            id=cart.id,
            items=items_out,
            subtotal=subtotal,
            total_items=total_items,
        )

    # ---------- Cart ----------
    def get_cart(self, user: User) -> CartOut:
        customer = self._get_or_create_customer(user)
        cart = self._get_or_create_cart(customer)
        self.db.commit()
        return self._serialize_cart(cart)

    def add_to_cart(self, user: User, payload: CartItemAddRequest) -> CartOut:
        customer = self._get_or_create_customer(user)
        cart = self._get_or_create_cart(customer)

        product = self.product_repo.get_detail_by_id(payload.product_id)
        if not product:
            raise NotFoundException("Product", str(payload.product_id))
        size = self.size_repo.get_by_id(payload.size_id)
        if not size:
            raise NotFoundException("Size", str(payload.size_id))

        product_size = self.product_repo.get_product_size(product.id, size.id)
        available_stock = product_size.stock if product_size else product.stock_quantity

        existing_item = self.cart_repo.get_item_by_product_size(cart.id, product.id, size.id)
        new_qty = (existing_item.quantity if existing_item else 0) + payload.quantity

        if available_stock < new_qty:
            raise BadRequestException(
                f"Requested quantity ({new_qty}) exceeds available stock ({available_stock})"
            )

        if existing_item:
            existing_item.quantity = new_qty
        else:
            self.db.add(
                CartItem(
                    cart_id=cart.id,
                    product_id=product.id,
                    size_id=size.id,
                    quantity=payload.quantity,
                )
            )
        self.db.commit()
        self.db.expire(cart)
        updated_cart = self.cart_repo.get_by_customer_id(customer.id)
        return self._serialize_cart(updated_cart)

    def update_cart_item(
        self, user: User, item_id: uuid.UUID, payload: CartItemUpdateRequest
    ) -> CartOut:
        customer = self._get_or_create_customer(user)
        cart = self._get_or_create_cart(customer)
        item = self.cart_repo.get_item(cart.id, item_id)
        if not item:
            raise NotFoundException("CartItem", str(item_id))

        if payload.quantity == 0:
            self.db.delete(item)
        else:
            product_size = self.product_repo.get_product_size(item.product_id, item.size_id)
            available = product_size.stock if product_size else item.product.stock_quantity
            if payload.quantity > available:
                raise BadRequestException(f"Only {available} units available in stock")
            item.quantity = payload.quantity

        self.db.commit()
        self.db.expire(cart)
        updated_cart = self.cart_repo.get_by_customer_id(customer.id)
        return self._serialize_cart(updated_cart)

    def remove_from_cart(self, user: User, item_id: uuid.UUID) -> CartOut:
        customer = self._get_or_create_customer(user)
        cart = self._get_or_create_cart(customer)
        item = self.cart_repo.get_item(cart.id, item_id)
        if not item:
            raise NotFoundException("CartItem", str(item_id))
        self.db.delete(item)
        self.db.commit()
        self.db.expire(cart)
        updated_cart = self.cart_repo.get_by_customer_id(customer.id)
        return self._serialize_cart(updated_cart)

    # ---------- Wishlist ----------
    def list_wishlist(self, user: User) -> list[WishlistItemOut]:
        customer = self._get_or_create_customer(user)
        self.db.commit()
        items = self.wishlist_repo.list_by_customer(customer.id)
        return [
            WishlistItemOut(
                id=w.id,
                product_id=w.product_id,
                created_at=w.created_at,
                product=CartProductSummary.model_validate(w.product),
            )
            for w in items
        ]

    def add_to_wishlist(self, user: User, payload: WishlistAddRequest) -> WishlistItemOut:
        customer = self._get_or_create_customer(user)
        product = self.product_repo.get_detail_by_id(payload.product_id)
        if not product:
            raise NotFoundException("Product", str(payload.product_id))

        existing = self.wishlist_repo.get_by_customer_and_product(customer.id, product.id)
        if not existing:
            existing = Wishlist(customer_id=customer.id, product_id=product.id)
            self.wishlist_repo.add(existing)
        self.db.commit()
        return WishlistItemOut(
            id=existing.id,
            product_id=product.id,
            created_at=existing.created_at,
            product=CartProductSummary.model_validate(product),
        )

    def remove_from_wishlist(self, user: User, product_id: uuid.UUID) -> None:
        customer = self._get_or_create_customer(user)
        existing = self.wishlist_repo.get_by_customer_and_product(customer.id, product_id)
        if not existing:
            raise NotFoundException("Wishlist item", str(product_id))
        self.wishlist_repo.delete(existing)
        self.db.commit()

    # ---------- Orders ----------
    def _serialize_order(self, order: Order) -> OrderOut:
        items_out: list[OrderItemOut] = []
        for item in order.items:
            primary_img = next(
                (img.image_url for img in item.product.images if img.is_primary),
                item.product.images[0].image_url if item.product.images else None,
            )
            items_out.append(
                OrderItemOut(
                    id=item.id,
                    product_id=item.product_id,
                    size_id=item.size_id,
                    quantity=item.quantity,
                    price=item.price,
                    product_name=item.product.name,
                    product_slug=item.product.slug,
                    product_image=primary_img,
                    size_label=f"{item.size.size_type} {item.size.size_name}",
                )
            )
        customer_email = order.customer.user.email if order.customer and order.customer.user else None
        customer_name = (
            f"{order.customer.user.first_name} {order.customer.user.last_name}"
            if order.customer and order.customer.user
            else None
        )
        return OrderOut(
            id=order.id,
            customer_id=order.customer_id,
            order_number=order.order_number,
            total_amount=order.total_amount,
            status=order.status,
            payment_status=order.payment_status,
            shipping_address=order.shipping_address,
            created_at=order.created_at,
            items=items_out,
            payments=[PaymentOut.model_validate(p) for p in order.payments],
            customer_email=customer_email,
            customer_name=customer_name,
        )

    def checkout(self, user: User, payload: CheckoutRequest) -> OrderOut:
        customer = self._get_or_create_customer(user)
        cart = self._get_or_create_cart(customer)
        if not cart.items:
            raise BadRequestException("Your cart is empty")

        total_amount = Decimal("0.00")
        order_items: list[OrderItem] = []

        for item in cart.items:
            product = self.product_repo.get_detail_by_id(item.product_id)
            if not product:
                raise NotFoundException("Product", str(item.product_id))
            product_size = self.product_repo.get_product_size(product.id, item.size_id)
            if product_size:
                if product_size.stock < item.quantity:
                    raise BadRequestException(
                        f"Insufficient stock for {product.name} ({item.size.size_type} {item.size.size_name})"
                    )
                product_size.stock -= item.quantity
            elif product.stock_quantity < item.quantity:
                raise BadRequestException(f"Insufficient stock for {product.name}")

            product.stock_quantity = max(0, product.stock_quantity - item.quantity)
            unit_price = product.discount_price or product.price
            total_amount += unit_price * item.quantity
            order_items.append(
                OrderItem(
                    product_id=product.id,
                    size_id=item.size_id,
                    quantity=item.quantity,
                    price=unit_price,
                )
            )

        customer.shipping_address = payload.shipping_address.model_dump()
        if payload.billing_address:
            customer.billing_address = payload.billing_address.model_dump()

        is_instant_paid = payload.payment_method in {"card", "apple_pay", "google_pay"}
        order = Order(
            customer_id=customer.id,
            order_number=f"SV-{uuid.uuid4().hex[:8].upper()}",
            total_amount=total_amount,
            status="processing" if is_instant_paid else "pending",
            payment_status="paid" if is_instant_paid else "pending",
            shipping_address=payload.shipping_address.model_dump(),
            items=order_items,
        )
        self.order_repo.add(order)
        self.db.flush()

        payment = Payment(
            order_id=order.id,
            payment_method=payload.payment_method,
            transaction_id=f"TXN-{uuid.uuid4().hex[:12].upper()}",
            amount=total_amount,
            status="paid" if is_instant_paid else "pending",
        )
        self.db.add(payment)

        # Clear cart
        for cart_item in list(cart.items):
            self.db.delete(cart_item)

        self.db.commit()
        created_order = self.order_repo.get_detail_by_id(order.id)
        return self._serialize_order(created_order)

    def list_orders(self, user: User) -> list[OrderOut]:
        if user.role == "admin":
            orders = self.order_repo.list_all_orders()
        else:
            customer = self._get_or_create_customer(user)
            self.db.commit()
            orders = self.order_repo.list_by_customer(customer.id)
        return [self._serialize_order(o) for o in orders]

    def get_order(self, user: User, order_id: uuid.UUID) -> OrderOut:
        order = self.order_repo.get_detail_by_id(order_id)
        if not order:
            raise NotFoundException("Order", str(order_id))
        if user.role != "admin" and order.customer.user_id != user.id:
            raise ForbiddenException("You do not have access to this order")
        return self._serialize_order(order)

    def update_order_status(
        self, order_id: uuid.UUID, payload: OrderStatusUpdateRequest
    ) -> OrderOut:
        order = self.order_repo.get_detail_by_id(order_id)
        if not order:
            raise NotFoundException("Order", str(order_id))
        if payload.status is not None:
            order.status = payload.status
        if payload.payment_status is not None:
            order.payment_status = payload.payment_status
            for p in order.payments:
                p.status = payload.payment_status
        self.db.commit()
        updated = self.order_repo.get_detail_by_id(order_id)
        return self._serialize_order(updated)

    # ---------- Reviews ----------
    def list_reviews(self, product_id: uuid.UUID) -> list[ReviewOut]:
        reviews = self.review_repo.list_by_product(product_id)
        results: list[ReviewOut] = []
        for r in reviews:
            u = r.customer.user if r.customer else None
            results.append(
                ReviewOut(
                    id=r.id,
                    product_id=r.product_id,
                    customer_id=r.customer_id,
                    rating=r.rating,
                    comment=r.comment,
                    created_at=r.created_at,
                    reviewer_name=f"{u.first_name} {u.last_name}" if u else "Verified Buyer",
                    reviewer_avatar=u.avatar if u else None,
                )
            )
        return results

    def create_review(self, user: User, payload: ReviewCreateRequest) -> ReviewOut:
        if not self.product_repo.get_by_id(payload.product_id):
            raise NotFoundException("Product", str(payload.product_id))
        customer = self._get_or_create_customer(user)

        existing = self.review_repo.get_by_customer_and_product(customer.id, payload.product_id)
        if existing:
            existing.rating = payload.rating
            existing.comment = payload.comment.strip()
            review = existing
        else:
            review = Review(
                product_id=payload.product_id,
                customer_id=customer.id,
                rating=payload.rating,
                comment=payload.comment.strip(),
            )
            self.review_repo.add(review)
        self.db.commit()
        self.db.refresh(review)
        return ReviewOut(
            id=review.id,
            product_id=review.product_id,
            customer_id=review.customer_id,
            rating=review.rating,
            comment=review.comment,
            created_at=review.created_at,
            reviewer_name=f"{user.first_name} {user.last_name}",
            reviewer_avatar=user.avatar,
        )
