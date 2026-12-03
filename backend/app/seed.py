from decimal import Decimal
import uuid
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.security import hash_password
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
from app.models.commerce import Cart, Order, OrderItem, Payment, Review
from app.models.user import Customer, User


BRANDS_DATA = [
    {
        "name": "Nike",
        "slug": "nike",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg",
        "description": "Engineered for athletes worldwide with Air cushioning, ZoomX propulsion, and iconic street silhouettes.",
    },
    {
        "name": "Adidas",
        "slug": "adidas",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/2/20/Adidas_Logo.svg",
        "description": "German sportswear pioneer uniting Lightstrike Pro speed, Boost energy return, and Originals heritage.",
    },
    {
        "name": "Puma",
        "slug": "puma",
        "logo": "https://upload.wikimedia.org/wikipedia/en/d/da/Puma_complete_logo.svg",
        "description": "Forever Faster footwear blending NITRO foam innovation with bold motorsport and lifestyle design.",
    },
    {
        "name": "Reebok",
        "slug": "reebok",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/0/02/Reebok_2019_logo.svg",
        "description": "Classic court icons and Floatride performance trainers built for studio, street, and gym.",
    },
    {
        "name": "New Balance",
        "slug": "new-balance",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/e/ea/New_Balance_logo.svg",
        "description": "Crafted comfort with FuelCell responsiveness, ABZORB cushioning, and timeless 990-series craftsmanship.",
    },
    {
        "name": "Skechers",
        "slug": "skechers",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/e/e5/Skechers_logo.svg",
        "description": "Ultra-lightweight Hyper Burst and Arch Fit comfort technology built for effortless all-day wear.",
    },
    {
        "name": "Converse",
        "slug": "converse",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/3/30/Converse_logo.svg",
        "description": "Timeless canvas and vulcanized rubber icons from the Chuck Taylor All Star to modern CX street editions.",
    },
    {
        "name": "Vans",
        "slug": "vans",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/9/91/Vans-logo.svg",
        "description": "Off The Wall skate heritage defined by waffle outsoles, suede uppers, and California street culture.",
    },
    {
        "name": "Jordan",
        "slug": "jordan",
        "logo": "https://upload.wikimedia.org/wikipedia/en/3/37/Jumpman_logo.svg",
        "description": "Championship basketball lineage and collector-grade retro drops engineered for flight on and off court.",
    },
    {
        "name": "Asics",
        "slug": "asics",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Asics_Logo.svg",
        "description": "Japanese precision running footwear featuring PureGEL shock absorption and FF BLAST PLUS cushioning.",
    },
]

CATEGORIES_DATA = [
    {
        "name": "Running",
        "slug": "running",
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    },
    {
        "name": "Basketball",
        "slug": "basketball",
        "image": "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=900&q=80",
    },
    {
        "name": "Lifestyle",
        "slug": "lifestyle",
        "image": "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    },
    {
        "name": "Skateboarding",
        "slug": "skateboarding",
        "image": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=80",
    },
    {
        "name": "Training",
        "slug": "training",
        "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=80",
    },
    {
        "name": "Trail & Outdoor",
        "slug": "trail-outdoor",
        "image": "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=80",
    },
]

SIZES_DATA = [
    # US
    *[("US", s) for s in ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"]],
    # UK
    *[("UK", s) for s in ["6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]],
    # EU
    *[("EU", s) for s in ["40", "40.5", "41", "42", "42.5", "43", "44", "44.5", "45", "46"]],
]

COLORS_DATA = [
    ("Obsidian Black", "#0F172A"),
    ("Cloud White", "#F8FAFC"),
    ("Crimson Red", "#DC2626"),
    ("Volt Neon", "#84CC16"),
    ("Cobalt Blue", "#2563EB"),
    ("Desert Sand", "#D6C7B2"),
    ("Metallic Silver", "#94A3B8"),
    ("Emerald Green", "#10B981"),
]

PRODUCTS_DATA = [
    {
        "name": "Nike Air Max Pulse Carbon",
        "brand": "Nike",
        "category": "Lifestyle",
        "price": Decimal("165.00"),
        "discount_price": Decimal("139.00"),
        "gender": "unisex",
        "sku": "NK-AMP-001",
        "featured": True,
        "is_trending": True,
        "is_new_arrival": True,
        "description": "Inspired by London's underground music scene, the Air Max Pulse pairs textile-wrapped midsoles and vacuum-sealed accents with point-loaded Air cushioning.",
        "colors": ["Obsidian Black", "Crimson Red", "Cloud White"],
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Jordan 1 Retro High OG Bred",
        "brand": "Jordan",
        "category": "Basketball",
        "price": Decimal("220.00"),
        "discount_price": None,
        "gender": "men",
        "sku": "JD-AJ1-002",
        "featured": True,
        "is_trending": True,
        "is_new_arrival": False,
        "description": "Full-grain heritage leather, encapsulated Nike Air heel unit, and iconic high-top ankle collar built for collector status.",
        "colors": ["Obsidian Black", "Crimson Red", "Cloud White"],
        "images": [
            "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Adidas Ultraboost Light 24",
        "brand": "Adidas",
        "category": "Running",
        "price": Decimal("190.00"),
        "discount_price": Decimal("159.00"),
        "gender": "unisex",
        "sku": "AD-UBL-003",
        "featured": True,
        "is_trending": True,
        "is_new_arrival": True,
        "description": "30% lighter BOOST cushioning meets a breathable PRIMEKNIT+ forged upper and Continental Rubber traction for relentless road energy.",
        "colors": ["Cloud White", "Volt Neon", "Obsidian Black"],
        "images": [
            "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "New Balance 990v6 Made in USA",
        "brand": "New Balance",
        "category": "Lifestyle",
        "price": Decimal("200.00"),
        "discount_price": None,
        "gender": "unisex",
        "sku": "NB-990V6-004",
        "featured": True,
        "is_trending": True,
        "is_new_arrival": False,
        "description": "Pigskin suede and breathable mesh layered over FuelCell foam and ENCAP midsole support for unmatched daily luxury.",
        "colors": ["Metallic Silver", "Desert Sand", "Obsidian Black"],
        "images": [
            "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Puma Deviate NITRO Elite 3",
        "brand": "Puma",
        "category": "Running",
        "price": Decimal("210.00"),
        "discount_price": Decimal("179.00"),
        "gender": "women",
        "sku": "PM-DNE-005",
        "featured": False,
        "is_trending": True,
        "is_new_arrival": True,
        "description": "Carbon-fiber PWRPLATE propulsion paired with nitrogen-infused NITROFOAM ELITE for marathon race-day PRs.",
        "colors": ["Volt Neon", "Obsidian Black", "Cobalt Blue"],
        "images": [
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Asics GEL-Kayano 31",
        "brand": "Asics",
        "category": "Running",
        "price": Decimal("165.00"),
        "discount_price": None,
        "gender": "unisex",
        "sku": "AS-GK31-006",
        "featured": True,
        "is_trending": False,
        "is_new_arrival": True,
        "description": "4D GUIDANCE SYSTEM adaptive stability combined with PureGEL rearfoot technology and FF BLAST PLUS ECO foam.",
        "colors": ["Cobalt Blue", "Cloud White", "Emerald Green"],
        "images": [
            "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Reebok Club C 85 Vintage",
        "brand": "Reebok",
        "category": "Lifestyle",
        "price": Decimal("95.00"),
        "discount_price": Decimal("79.00"),
        "gender": "unisex",
        "sku": "RB-CC85-007",
        "featured": False,
        "is_trending": True,
        "is_new_arrival": False,
        "description": "Supple garment leather upper, exposed foam tongue, and terry cloth lining straight from the 1985 tennis archive.",
        "colors": ["Cloud White", "Emerald Green", "Desert Sand"],
        "images": [
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Converse Chuck 70 De Luxe",
        "brand": "Converse",
        "category": "Lifestyle",
        "price": Decimal("115.00"),
        "discount_price": None,
        "gender": "women",
        "sku": "CV-C70-008",
        "featured": False,
        "is_trending": False,
        "is_new_arrival": True,
        "description": "Heavyweight 12oz organic canvas, OrthoLite footbed cushioning, and elevated lugged rubber sidewalls.",
        "colors": ["Obsidian Black", "Cloud White", "Desert Sand"],
        "images": [
            "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Vans Knu Skool Suede",
        "brand": "Vans",
        "category": "Skateboarding",
        "price": Decimal("85.00"),
        "discount_price": Decimal("69.00"),
        "gender": "unisex",
        "sku": "VN-KNU-009",
        "featured": True,
        "is_trending": True,
        "is_new_arrival": True,
        "description": "Puffy 90s-inspired tongue, 3D-molded Sidestripe, and signature rubber waffle tread engineered for boardfeel.",
        "colors": ["Obsidian Black", "Cloud White", "Cobalt Blue"],
        "images": [
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Skechers Max Cushioning Hyper",
        "brand": "Skechers",
        "category": "Training",
        "price": Decimal("125.00"),
        "discount_price": Decimal("99.00"),
        "gender": "men",
        "sku": "SK-MCH-010",
        "featured": False,
        "is_trending": False,
        "is_new_arrival": True,
        "description": "ULTRA GO platform paired with Air-Cooled Goga Mat insole and Goodyear Performance rubber outsole.",
        "colors": ["Obsidian Black", "Metallic Silver", "Cobalt Blue"],
        "images": [
            "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Nike Pegasus Trail 5 Gore-Tex",
        "brand": "Nike",
        "category": "Trail & Outdoor",
        "price": Decimal("170.00"),
        "discount_price": None,
        "gender": "men",
        "sku": "NK-PT5-011",
        "featured": False,
        "is_trending": True,
        "is_new_arrival": True,
        "description": "Waterproof GORE-TEX upper, ReactX foam midsole, and generative ATC outsole grip built for wet alpine terrain.",
        "colors": ["Emerald Green", "Obsidian Black", "Desert Sand"],
        "images": [
            "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85",
        ],
    },
    {
        "name": "Adidas AE 1 Velocity Blue",
        "brand": "Adidas",
        "category": "Basketball",
        "price": Decimal("130.00"),
        "discount_price": None,
        "gender": "men",
        "sku": "AD-AE1-012",
        "featured": True,
        "is_trending": True,
        "is_new_arrival": True,
        "description": "Futuristic TPU generative support wing combined with dual-density JET BOOST and Lightstrike court responsiveness.",
        "colors": ["Cobalt Blue", "Obsidian Black", "Volt Neon"],
        "images": [
            "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1000&q=85",
            "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1000&q=85",
        ],
    },
]


def seed_database(db: Session) -> None:
    """Idempotent seed script populating brands, categories, sizes, colors, products, users, and sample orders."""
    # 1. Users
    admin_user = db.scalar(select(User).where(User.email == "admin@shoeverse.com"))
    if not admin_user:
        admin_user = User(
            first_name="Elena",
            last_name="Vance",
            email="admin@shoeverse.com",
            password_hash=hash_password("Admin@123"),
            phone="+1-555-0100",
            role="admin",
        )
        db.add(admin_user)
        db.flush()
        admin_cust = Customer(user_id=admin_user.id)
        db.add(admin_cust)
        db.flush()
        db.add(Cart(customer_id=admin_cust.id))

    customer_user = db.scalar(select(User).where(User.email == "alex@shoeverse.com"))
    if not customer_user:
        customer_user = User(
            first_name="Alex",
            last_name="Mercer",
            email="alex@shoeverse.com",
            password_hash=hash_password("Customer@123"),
            phone="+1-555-0199",
            role="customer",
        )
        db.add(customer_user)
        db.flush()
        customer_profile = Customer(
            user_id=customer_user.id,
            shipping_address={
                "full_name": "Alex Mercer",
                "street": "742 Mercer St, Apt 4B",
                "city": "New York",
                "state": "NY",
                "postal_code": "10012",
                "country": "United States",
                "phone": "+1-555-0199",
            },
        )
        db.add(customer_profile)
        db.flush()
        db.add(Cart(customer_id=customer_profile.id))
    else:
        customer_profile = db.scalar(select(Customer).where(Customer.user_id == customer_user.id))

    # 2. Brands
    brands_by_name: dict[str, Brand] = {}
    for b in BRANDS_DATA:
        brand = db.scalar(select(Brand).where(Brand.slug == b["slug"]))
        if not brand:
            brand = Brand(**b)
            db.add(brand)
            db.flush()
        brands_by_name[b["name"]] = brand

    # 3. Categories
    cats_by_name: dict[str, Category] = {}
    for c in CATEGORIES_DATA:
        cat = db.scalar(select(Category).where(Category.slug == c["slug"]))
        if not cat:
            cat = Category(**c)
            db.add(cat)
            db.flush()
        cats_by_name[c["name"]] = cat

    # 4. Sizes (US, UK, EU)
    sizes_list: list[Size] = []
    for stype, sname in SIZES_DATA:
        size = db.scalar(select(Size).where(Size.size_type == stype, Size.size_name == sname))
        if not size:
            size = Size(size_type=stype, size_name=sname)
            db.add(size)
            db.flush()
        sizes_list.append(size)

    # 5. Colors
    colors_by_name: dict[str, Color] = {}
    for cname, hex_code in COLORS_DATA:
        color = db.scalar(select(Color).where(Color.name == cname))
        if not color:
            color = Color(name=cname, hex_code=hex_code)
            db.add(color)
            db.flush()
        colors_by_name[cname] = color

    # 6. Products
    seeded_products: list[Product] = []
    for pdata in PRODUCTS_DATA:
        existing = db.scalar(select(Product).where(Product.sku == pdata["sku"]))
        if existing:
            seeded_products.append(existing)
            continue

        slug = pdata["name"].lower().replace(" ", "-").replace("'", "")
        product = Product(
            brand_id=brands_by_name[pdata["brand"]].id,
            category_id=cats_by_name[pdata["category"]].id,
            name=pdata["name"],
            slug=slug,
            description=pdata["description"],
            price=pdata["price"],
            discount_price=pdata["discount_price"],
            gender=pdata["gender"],
            stock_quantity=0,
            sku=pdata["sku"],
            featured=pdata["featured"],
            is_new_arrival=pdata["is_new_arrival"],
            is_trending=pdata["is_trending"],
        )
        for idx, url in enumerate(pdata["images"]):
            product.images.append(ProductImage(image_url=url, is_primary=idx == 0))

        total_stock = 0
        # Attach US, UK, EU sizes
        for idx, sz in enumerate(sizes_list):
            if idx % 2 == 0 or sz.size_name in {"9", "9.5", "10", "8", "42", "43"}:
                qty = 8 + (idx % 5) * 3
                product.product_sizes.append(ProductSize(size_id=sz.id, stock=qty))
                total_stock += qty
        product.stock_quantity = total_stock

        for cname in pdata["colors"]:
            product.product_colors.append(ProductColor(color_id=colors_by_name[cname].id))

        db.add(product)
        db.flush()
        seeded_products.append(product)

    # 7. Sample Reviews & Order for customer
    if customer_profile and seeded_products:
        existing_review = db.scalar(select(Review).limit(1))
        if not existing_review:
            sample_comments = [
                (5, "Incredibly responsive cushioning and the materials feel genuinely premium right out of the box."),
                (5, "True to size across US/EU sizing. Cleanest silhouette in my rotation right now."),
                (4, "Super comfortable for all-day walking and gym sessions. Fast delivery too."),
            ]
            for idx, prod in enumerate(seeded_products[:6]):
                rating, comment = sample_comments[idx % len(sample_comments)]
                db.add(
                    Review(
                        product_id=prod.id,
                        customer_id=customer_profile.id,
                        rating=rating,
                        comment=comment,
                    )
                )

        existing_order = db.scalar(select(Order).limit(1))
        if not existing_order and sizes_list:
            first_prod = seeded_products[0]
            second_prod = seeded_products[1]
            p1_price = first_prod.discount_price or first_prod.price
            p2_price = second_prod.discount_price or second_prod.price
            order = Order(
                customer_id=customer_profile.id,
                order_number="SV-20260001",
                total_amount=p1_price + p2_price,
                status="shipped",
                payment_status="paid",
                shipping_address=customer_profile.shipping_address,
                items=[
                    OrderItem(
                        product_id=first_prod.id,
                        size_id=sizes_list[4].id,
                        quantity=1,
                        price=p1_price,
                    ),
                    OrderItem(
                        product_id=second_prod.id,
                        size_id=sizes_list[5].id,
                        quantity=1,
                        price=p2_price,
                    ),
                ],
            )
            db.add(order)
            db.flush()
            db.add(
                Payment(
                    order_id=order.id,
                    payment_method="card",
                    transaction_id=f"TXN-{uuid.uuid4().hex[:10].upper()}",
                    amount=order.total_amount,
                    status="paid",
                )
            )

    db.commit()
