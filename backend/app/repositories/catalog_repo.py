from decimal import Decimal
from typing import Optional
import uuid
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, joinedload, selectinload
from app.models.catalog import (
    Brand,
    Category,
    Color,
    Product,
    ProductColor,
    ProductImage,
    ProductSize,
    Size,
)
from app.models.commerce import Review
from app.repositories.base import BaseRepository


class BrandRepository(BaseRepository[Brand]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Brand)

    def get_by_slug(self, slug: str) -> Optional[Brand]:
        return self.db.scalar(select(Brand).where(Brand.slug == slug))

    def get_by_name(self, name: str) -> Optional[Brand]:
        return self.db.scalar(select(Brand).where(func.lower(Brand.name) == name.lower()))

    def list_with_counts(self) -> list[tuple[Brand, int]]:
        stmt = (
            select(Brand, func.count(Product.id).label("product_count"))
            .outerjoin(Product, Product.brand_id == Brand.id)
            .group_by(Brand.id)
            .order_by(Brand.name.asc())
        )
        return list(self.db.execute(stmt).all())


class CategoryRepository(BaseRepository[Category]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Category)

    def get_by_slug(self, slug: str) -> Optional[Category]:
        return self.db.scalar(select(Category).where(Category.slug == slug))

    def get_by_name(self, name: str) -> Optional[Category]:
        return self.db.scalar(select(Category).where(func.lower(Category.name) == name.lower()))

    def list_with_counts(self) -> list[tuple[Category, int]]:
        stmt = (
            select(Category, func.count(Product.id).label("product_count"))
            .outerjoin(Product, Product.category_id == Category.id)
            .group_by(Category.id)
            .order_by(Category.name.asc())
        )
        return list(self.db.execute(stmt).all())


class SizeRepository(BaseRepository[Size]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Size)

    def list_by_type(self, size_type: Optional[str] = None) -> list[Size]:
        stmt = select(Size).order_by(Size.size_type.asc(), Size.size_name.asc())
        if size_type:
            stmt = stmt.where(Size.size_type == size_type.upper())
        return list(self.db.scalars(stmt).all())

    def get_by_name_and_type(self, size_name: str, size_type: str) -> Optional[Size]:
        return self.db.scalar(
            select(Size).where(
                Size.size_name == size_name,
                Size.size_type == size_type.upper(),
            )
        )


class ColorRepository(BaseRepository[Color]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Color)

    def list_ordered(self) -> list[Color]:
        return list(self.db.scalars(select(Color).order_by(Color.name.asc())).all())

    def get_by_name(self, name: str) -> Optional[Color]:
        return self.db.scalar(select(Color).where(func.lower(Color.name) == name.lower()))


class ProductRepository(BaseRepository[Product]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Product)

    def _base_product_query(self) -> Select[tuple[Product]]:
        return select(Product).options(
            joinedload(Product.brand),
            joinedload(Product.category),
            selectinload(Product.images),
            selectinload(Product.product_sizes).joinedload(ProductSize.size),
            selectinload(Product.product_colors).joinedload(ProductColor.color),
            selectinload(Product.reviews),
        )

    def get_detail_by_id(self, product_id: uuid.UUID) -> Optional[Product]:
        stmt = self._base_product_query().where(Product.id == product_id)
        return self.db.scalar(stmt)

    def get_detail_by_slug(self, slug: str) -> Optional[Product]:
        stmt = self._base_product_query().where(Product.slug == slug)
        return self.db.scalar(stmt)

    def get_by_sku(self, sku: str) -> Optional[Product]:
        return self.db.scalar(select(Product).where(Product.sku == sku))

    def get_by_slug(self, slug: str) -> Optional[Product]:
        return self.db.scalar(select(Product).where(Product.slug == slug))

    def list_filtered(
        self,
        *,
        search: Optional[str] = None,
        brand_ids: Optional[list[uuid.UUID]] = None,
        brand_slug: Optional[str] = None,
        category_ids: Optional[list[uuid.UUID]] = None,
        category_slug: Optional[str] = None,
        gender: Optional[str] = None,
        min_price: Optional[Decimal] = None,
        max_price: Optional[Decimal] = None,
        size_type: Optional[str] = None,
        size_name: Optional[str] = None,
        color_id: Optional[uuid.UUID] = None,
        featured: Optional[bool] = None,
        is_new_arrival: Optional[bool] = None,
        is_trending: Optional[bool] = None,
        in_stock: Optional[bool] = None,
        sort: str = "newest",
        page: int = 1,
        page_size: int = 12,
    ) -> tuple[list[Product], int]:
        id_stmt = select(Product.id)

        if search:
            pattern = f"%{search.strip()}%"
            id_stmt = id_stmt.join(Brand, Product.brand_id == Brand.id).where(
                Product.name.ilike(pattern)
                | Product.description.ilike(pattern)
                | Product.sku.ilike(pattern)
                | Brand.name.ilike(pattern)
            )

        if brand_ids:
            id_stmt = id_stmt.where(Product.brand_id.in_(brand_ids))
        if brand_slug:
            id_stmt = id_stmt.where(
                Product.brand.has(Brand.slug == brand_slug)
            )
        if category_ids:
            id_stmt = id_stmt.where(Product.category_id.in_(category_ids))
        if category_slug:
            id_stmt = id_stmt.where(
                Product.category.has(Category.slug == category_slug)
            )
        if gender:
            id_stmt = id_stmt.where(Product.gender == gender.lower())

        effective_price = func.coalesce(Product.discount_price, Product.price)
        if min_price is not None:
            id_stmt = id_stmt.where(effective_price >= min_price)
        if max_price is not None:
            id_stmt = id_stmt.where(effective_price <= max_price)

        if size_type or size_name:
            size_subq = select(ProductSize.product_id).join(Size, ProductSize.size_id == Size.id).where(
                ProductSize.stock > 0
            )
            if size_type:
                size_subq = size_subq.where(Size.size_type == size_type.upper())
            if size_name:
                size_subq = size_subq.where(Size.size_name == size_name)
            id_stmt = id_stmt.where(Product.id.in_(size_subq))

        if color_id:
            color_subq = select(ProductColor.product_id).where(ProductColor.color_id == color_id)
            id_stmt = id_stmt.where(Product.id.in_(color_subq))

        if featured is not None:
            id_stmt = id_stmt.where(Product.featured == featured)
        if is_new_arrival is not None:
            id_stmt = id_stmt.where(Product.is_new_arrival == is_new_arrival)
        if is_trending is not None:
            id_stmt = id_stmt.where(Product.is_trending == is_trending)
        if in_stock:
            id_stmt = id_stmt.where(Product.stock_quantity > 0)

        id_stmt = id_stmt.distinct()
        total = self.db.scalar(select(func.count()).select_from(id_stmt.subquery())) or 0

        # Apply ordering on full query restricted to matched IDs
        matched_ids_subq = id_stmt.subquery()
        query = self._base_product_query().where(Product.id.in_(select(matched_ids_subq.c.id)))

        if sort == "price_asc":
            query = query.order_by(effective_price.asc(), Product.created_at.desc())
        elif sort == "price_desc":
            query = query.order_by(effective_price.desc(), Product.created_at.desc())
        elif sort == "featured":
            query = query.order_by(Product.featured.desc(), Product.created_at.desc())
        elif sort == "rating":
            rating_subq = (
                select(
                    Review.product_id,
                    func.coalesce(func.avg(Review.rating), 0).label("avg_rating"),
                )
                .group_by(Review.product_id)
                .subquery()
            )
            query = query.outerjoin(rating_subq, Product.id == rating_subq.c.product_id).order_by(
                func.coalesce(rating_subq.c.avg_rating, 0).desc(),
                Product.created_at.desc(),
            )
        else:  # newest
            query = query.order_by(Product.created_at.desc())

        offset = (page - 1) * page_size
        items = list(self.db.scalars(query.offset(offset).limit(page_size)).unique().all())
        return items, total

    def get_product_size(self, product_id: uuid.UUID, size_id: uuid.UUID) -> Optional[ProductSize]:
        return self.db.scalar(
            select(ProductSize).where(
                ProductSize.product_id == product_id,
                ProductSize.size_id == size_id,
            )
        )

    def count_low_stock(self, threshold: int = 10) -> int:
        return self.db.scalar(
            select(func.count(Product.id)).where(Product.stock_quantity <= threshold)
        ) or 0

    def count_all(self) -> int:
        return self.db.scalar(select(func.count(Product.id))) or 0
