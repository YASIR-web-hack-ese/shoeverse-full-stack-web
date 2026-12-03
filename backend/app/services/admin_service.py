from collections import defaultdict
from decimal import Decimal
from typing import Optional
import uuid
from sqlalchemy.orm import Session
from app.core.exceptions import NotFoundException
from app.repositories.catalog_repo import ProductRepository
from app.repositories.commerce_repo import OrderRepository
from app.repositories.user_repo import CustomerRepository, UserRepository
from app.schemas.commerce import (
    AdminDashboardStatsOut,
    AdminUserOut,
    AdminUserUpdateRequest,
    SalesReportOut,
)


class AdminService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.user_repo = UserRepository(db)
        self.customer_repo = CustomerRepository(db)
        self.product_repo = ProductRepository(db)
        self.order_repo = OrderRepository(db)

    def get_dashboard_stats(self) -> AdminDashboardStatsOut:
        orders = self.order_repo.list_all_orders()
        total_revenue = sum(
            (o.total_amount for o in orders if o.status != "cancelled"),
            Decimal("0.00"),
        )
        pending_orders = sum(1 for o in orders if o.status == "pending")
        orders_by_status: dict[str, int] = defaultdict(int)
        revenue_by_day_map: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
        brand_revenue: dict[str, dict] = {}
        product_sales: dict[str, dict] = {}

        for o in orders:
            orders_by_status[o.status] += 1
            day_key = o.created_at.strftime("%Y-%m-%d")
            if o.status != "cancelled":
                revenue_by_day_map[day_key] += o.total_amount
                for item in o.items:
                    bname = item.product.brand.name if item.product and item.product.brand else "Other"
                    brand_entry = brand_revenue.setdefault(
                        bname, {"brand": bname, "revenue": Decimal("0.00"), "units": 0}
                    )
                    brand_entry["revenue"] += item.price * item.quantity
                    brand_entry["units"] += item.quantity

                    pname = item.product.name if item.product else "Unknown"
                    pid = str(item.product_id)
                    prod_entry = product_sales.setdefault(
                        pid, {"id": pid, "name": pname, "revenue": Decimal("0.00"), "units": 0}
                    )
                    prod_entry["revenue"] += item.price * item.quantity
                    prod_entry["units"] += item.quantity

        revenue_by_day = [
            {"date": day, "revenue": float(amt)}
            for day, amt in sorted(revenue_by_day_map.items())
        ]
        top_brands = sorted(
            [
                {"brand": v["brand"], "revenue": float(v["revenue"]), "units": v["units"]}
                for v in brand_revenue.values()
            ],
            key=lambda x: x["revenue"],
            reverse=True,
        )[:6]
        top_products = sorted(
            [
                {
                    "id": v["id"],
                    "name": v["name"],
                    "revenue": float(v["revenue"]),
                    "units": v["units"],
                }
                for v in product_sales.values()
            ],
            key=lambda x: x["revenue"],
            reverse=True,
        )[:6]

        return AdminDashboardStatsOut(
            total_revenue=total_revenue,
            total_orders=len(orders),
            total_customers=self.customer_repo.count_customers(),
            total_products=self.product_repo.count_all(),
            low_stock_products=self.product_repo.count_low_stock(10),
            pending_orders=pending_orders,
            revenue_by_day=revenue_by_day,
            orders_by_status=dict(orders_by_status),
            top_brands=top_brands,
            top_products=top_products,
        )

    def get_sales_report(self) -> SalesReportOut:
        orders = self.order_repo.list_all_orders()
        paid_orders = [o for o in orders if o.payment_status == "paid" and o.status != "cancelled"]
        total_revenue = sum((o.total_amount for o in paid_orders), Decimal("0.00"))
        avg_val = (total_revenue / len(paid_orders)) if paid_orders else Decimal("0.00")

        brand_map: dict[str, dict] = {}
        category_map: dict[str, dict] = {}
        recent_transactions: list[dict] = []

        for o in paid_orders:
            for item in o.items:
                line_rev = item.price * item.quantity
                bname = item.product.brand.name if item.product and item.product.brand else "Other"
                cname = (
                    item.product.category.name if item.product and item.product.category else "Other"
                )
                b_entry = brand_map.setdefault(
                    bname, {"name": bname, "revenue": Decimal("0.00"), "units": 0}
                )
                b_entry["revenue"] += line_rev
                b_entry["units"] += item.quantity

                c_entry = category_map.setdefault(
                    cname, {"name": cname, "revenue": Decimal("0.00"), "units": 0}
                )
                c_entry["revenue"] += line_rev
                c_entry["units"] += item.quantity

            for p in o.payments:
                recent_transactions.append(
                    {
                        "order_number": o.order_number,
                        "transaction_id": p.transaction_id,
                        "payment_method": p.payment_method,
                        "amount": float(p.amount),
                        "status": p.status,
                        "created_at": p.created_at.isoformat(),
                    }
                )

        return SalesReportOut(
            total_revenue=total_revenue,
            paid_orders_count=len(paid_orders),
            average_order_value=round(avg_val, 2),
            brand_breakdown=[
                {"name": v["name"], "revenue": float(v["revenue"]), "units": v["units"]}
                for v in sorted(brand_map.values(), key=lambda x: x["revenue"], reverse=True)
            ],
            category_breakdown=[
                {"name": v["name"], "revenue": float(v["revenue"]), "units": v["units"]}
                for v in sorted(category_map.values(), key=lambda x: x["revenue"], reverse=True)
            ],
            recent_transactions=recent_transactions[:20],
        )

    def list_users(self, search: Optional[str] = None) -> list[AdminUserOut]:
        users = self.user_repo.list_users(search=search)
        return [AdminUserOut.model_validate(u) for u in users]

    def update_user(self, user_id: uuid.UUID, payload: AdminUserUpdateRequest) -> AdminUserOut:
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundException("User", str(user_id))
        if payload.role is not None:
            user.role = payload.role
        if payload.is_active is not None:
            user.is_active = payload.is_active
        self.db.commit()
        self.db.refresh(user)
        return AdminUserOut.model_validate(user)
