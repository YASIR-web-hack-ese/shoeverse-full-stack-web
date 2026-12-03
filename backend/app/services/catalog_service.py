from decimal import Decimal
import math
import re
from typing import Optional
import uuid
from sqlalchemy.orm import Session
from app.core.exceptions import BadRequestException, ConflictException, NotFoundException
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
from app.repositories.catalog_repo import (
    BrandRepository,
    CategoryRepository,
    ColorRepository,
    ProductRepository,
    SizeRepository,
)
from app.schemas.catalog import (
    BrandCreate,
    BrandOut,
    BrandUpdate,
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    ColorCreate,
    ColorOut,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    SizeCreate,
    SizeOut,
)
from app.schemas.common import PaginatedResponse


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", value.strip().lower()).strip("-")
    return slug or uuid.uuid4().hex[:8]


class CatalogService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.brand_repo = BrandRepository(db)
        self.category_repo = CategoryRepository(db)
        self.size_repo = SizeRepository(db)
        self.color_repo = ColorRepository(db)
        self.product_repo = ProductRepository(db)

    # ---------- Brands ----------
    def list_brands(self) -> list[BrandOut]:
        rows = self.brand_repo.list_with_counts()
        results: list[BrandOut] = []
        for brand, count in rows:
            out = BrandOut.model_validate(brand)
            out.product_count = int(count)
            results.append(out)
        return results

    def get_brand(self, brand_id: uuid.UUID) -> BrandOut:
        brand = self.brand_repo.get_by_id(brand_id)
        if not brand:
            raise NotFoundException("Brand", str(brand_id))
        out = BrandOut.model_validate(brand)
        out.product_count = len(brand.products)
        return out

    def create_brand(self, payload: BrandCreate) -> BrandOut:
        slug = payload.slug or slugify(payload.name)
        if self.brand_repo.get_by_name(payload.name) or self.brand_repo.get_by_slug(slug):
            raise ConflictException(f"Brand '{payload.name}' already exists")
        brand = Brand(
            name=payload.name.strip(),
            slug=slug,
            logo=payload.logo,
            description=payload.description,
        )
        self.brand_repo.add(brand)
        self.db.commit()
        self.db.refresh(brand)
        return BrandOut.model_validate(brand)

    def update_brand(self, brand_id: uuid.UUID, payload: BrandUpdate) -> BrandOut:
        brand = self.brand_repo.get_by_id(brand_id)
        if not brand:
            raise NotFoundException("Brand", str(brand_id))
        if payload.name is not None:
            brand.name = payload.name.strip()
        if payload.slug is not None:
            brand.slug = payload.slug.strip()
        if payload.logo is not None:
            brand.logo = payload.logo
        if payload.description is not None:
            brand.description = payload.description
        self.db.commit()
        self.db.refresh(brand)
        return BrandOut.model_validate(brand)

    def delete_brand(self, brand_id: uuid.UUID) -> None:
        brand = self.brand_repo.get_by_id(brand_id)
        if not brand:
            raise NotFoundException("Brand", str(brand_id))
        if brand.products:
            raise BadRequestException("Cannot delete brand with existing products")
        self.brand_repo.delete(brand)
        self.db.commit()

    # ---------- Categories ----------
    def list_categories(self) -> list[CategoryOut]:
        rows = self.category_repo.list_with_counts()
        results: list[CategoryOut] = []
        for category, count in rows:
            out = CategoryOut.model_validate(category)
            out.product_count = int(count)
            results.append(out)
        return results

    def get_category(self, category_id: uuid.UUID) -> CategoryOut:
        category = self.category_repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category", str(category_id))
        out = CategoryOut.model_validate(category)
        out.product_count = len(category.products)
        return out

    def create_category(self, payload: CategoryCreate) -> CategoryOut:
        slug = payload.slug or slugify(payload.name)
        if self.category_repo.get_by_name(payload.name) or self.category_repo.get_by_slug(slug):
            raise ConflictException(f"Category '{payload.name}' already exists")
        category = Category(name=payload.name.strip(), slug=slug, image=payload.image)
        self.category_repo.add(category)
        self.db.commit()
        self.db.refresh(category)
        return CategoryOut.model_validate(category)

    def update_category(self, category_id: uuid.UUID, payload: CategoryUpdate) -> CategoryOut:
        category = self.category_repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category", str(category_id))
        if payload.name is not None:
            category.name = payload.name.strip()
        if payload.slug is not None:
            category.slug = payload.slug.strip()
        if payload.image is not None:
            category.image = payload.image
        self.db.commit()
        self.db.refresh(category)
        return CategoryOut.model_validate(category)

    def delete_category(self, category_id: uuid.UUID) -> None:
        category = self.category_repo.get_by_id(category_id)
        if not category:
            raise NotFoundException("Category", str(category_id))
        if category.products:
            raise BadRequestException("Cannot delete category with existing products")
        self.category_repo.delete(category)
        self.db.commit()

    # ---------- Sizes & Colors ----------
    def list_sizes(self, size_type: Optional[str] = None) -> list[SizeOut]:
        sizes = self.size_repo.list_by_type(size_type)
        return [SizeOut.model_validate(s) for s in sizes]

    def create_size(self, payload: SizeCreate) -> SizeOut:
        existing = self.size_repo.get_by_name_and_type(payload.size_name, payload.size_type)
        if existing:
            return SizeOut.model_validate(existing)
        size = Size(size_name=payload.size_name.strip(), size_type=payload.size_type.upper())
        self.size_repo.add(size)
        self.db.commit()
        self.db.refresh(size)
        return SizeOut.model_validate(size)

    def list_colors(self) -> list[ColorOut]:
        return [ColorOut.model_validate(c) for c in self.color_repo.list_ordered()]

    def create_color(self, payload: ColorCreate) -> ColorOut:
        existing = self.color_repo.get_by_name(payload.name)
        if existing:
            return ColorOut.model_validate(existing)
        color = Color(name=payload.name.strip(), hex_code=payload.hex_code.upper())
        self.color_repo.add(color)
        self.db.commit()
        self.db.refresh(color)
        return ColorOut.model_validate(color)

    # ---------- Products ----------
    def _to_product_out(self, product: Product) -> ProductOut:
        out = ProductOut.model_validate(product)
        reviews = product.reviews or []
        out.review_count = len(reviews)
        out.average_rating = (
            round(sum(r.rating for r in reviews) / len(reviews), 2) if reviews else 0.0
        )
        return out

    def list_products(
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
    ) -> PaginatedResponse[ProductOut]:
        items, total = self.product_repo.list_filtered(
            search=search,
            brand_ids=brand_ids,
            brand_slug=brand_slug,
            category_ids=category_ids,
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
        total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
        return PaginatedResponse[ProductOut](
            items=[self._to_product_out(p) for p in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_product(self, identifier: str) -> ProductOut:
        product: Optional[Product] = None
        try:
            product_uuid = uuid.UUID(identifier)
            product = self.product_repo.get_detail_by_id(product_uuid)
        except ValueError:
            product = self.product_repo.get_detail_by_slug(identifier)

        if not product:
            raise NotFoundException("Product", identifier)
        return self._to_product_out(product)

    def create_product(self, payload: ProductCreate) -> ProductOut:
        if not self.brand_repo.get_by_id(payload.brand_id):
            raise NotFoundException("Brand", str(payload.brand_id))
        if not self.category_repo.get_by_id(payload.category_id):
            raise NotFoundException("Category", str(payload.category_id))
        if self.product_repo.get_by_sku(payload.sku):
            raise ConflictException(f"SKU '{payload.sku}' already exists")
        if payload.discount_price is not None and payload.discount_price >= payload.price:
            raise BadRequestException("Discount price must be lower than regular price")

        base_slug = payload.slug or slugify(payload.name)
        slug = base_slug
        if self.product_repo.get_by_slug(slug):
            slug = f"{base_slug}-{uuid.uuid4().hex[:6]}"

        total_size_stock = sum(s.stock for s in payload.sizes) if payload.sizes else payload.stock_quantity

        product = Product(
            brand_id=payload.brand_id,
            category_id=payload.category_id,
            name=payload.name.strip(),
            slug=slug,
            description=payload.description.strip(),
            price=payload.price,
            discount_price=payload.discount_price,
            gender=payload.gender,
            stock_quantity=total_size_stock,
            sku=payload.sku.strip(),
            featured=payload.featured,
            is_new_arrival=payload.is_new_arrival,
            is_trending=payload.is_trending,
        )
        for idx, img in enumerate(payload.images):
            product.images.append(
                ProductImage(
                    image_url=img.image_url,
                    is_primary=img.is_primary or idx == 0,
                )
            )
        for sz in payload.sizes:
            if not self.size_repo.get_by_id(sz.size_id):
                raise NotFoundException("Size", str(sz.size_id))
            product.product_sizes.append(ProductSize(size_id=sz.size_id, stock=sz.stock))
        for cid in payload.color_ids:
            if not self.color_repo.get_by_id(cid):
                raise NotFoundException("Color", str(cid))
            product.product_colors.append(ProductColor(color_id=cid))

        self.product_repo.add(product)
        self.db.commit()
        created = self.product_repo.get_detail_by_id(product.id)
        return self._to_product_out(created)

    def update_product(self, product_id: uuid.UUID, payload: ProductUpdate) -> ProductOut:
        product = self.product_repo.get_detail_by_id(product_id)
        if not product:
            raise NotFoundException("Product", str(product_id))

        if payload.brand_id is not None:
            if not self.brand_repo.get_by_id(payload.brand_id):
                raise NotFoundException("Brand", str(payload.brand_id))
            product.brand_id = payload.brand_id
        if payload.category_id is not None:
            if not self.category_repo.get_by_id(payload.category_id):
                raise NotFoundException("Category", str(payload.category_id))
            product.category_id = payload.category_id
        if payload.name is not None:
            product.name = payload.name.strip()
        if payload.slug is not None:
            product.slug = payload.slug.strip()
        if payload.description is not None:
            product.description = payload.description.strip()
        if payload.price is not None:
            product.price = payload.price
        if payload.discount_price is not None:
            product.discount_price = payload.discount_price
        if payload.gender is not None:
            product.gender = payload.gender
        if payload.stock_quantity is not None:
            product.stock_quantity = payload.stock_quantity
        if payload.sku is not None:
            product.sku = payload.sku.strip()
        if payload.featured is not None:
            product.featured = payload.featured
        if payload.is_new_arrival is not None:
            product.is_new_arrival = payload.is_new_arrival
        if payload.is_trending is not None:
            product.is_trending = payload.is_trending

        if payload.images is not None:
            product.images.clear()
            for idx, img in enumerate(payload.images):
                product.images.append(
                    ProductImage(image_url=img.image_url, is_primary=img.is_primary or idx == 0)
                )

        if payload.sizes is not None:
            product.product_sizes.clear()
            for sz in payload.sizes:
                product.product_sizes.append(ProductSize(size_id=sz.size_id, stock=sz.stock))
            product.stock_quantity = sum(s.stock for s in payload.sizes)

        if payload.color_ids is not None:
            product.product_colors.clear()
            for cid in payload.color_ids:
                product.product_colors.append(ProductColor(color_id=cid))

        self.db.commit()
        updated = self.product_repo.get_detail_by_id(product.id)
        return self._to_product_out(updated)

    def delete_product(self, product_id: uuid.UUID) -> None:
        product = self.product_repo.get_by_id(product_id)
        if not product:
            raise NotFoundException("Product", str(product_id))
        self.product_repo.delete(product)
        self.db.commit()
