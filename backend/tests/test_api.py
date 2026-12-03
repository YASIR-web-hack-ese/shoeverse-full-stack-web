import os
from pathlib import Path
import tempfile
import pytest
from fastapi.testclient import TestClient

# Configure isolated test SQLite database before importing app
_tmp_db = Path(tempfile.gettempdir()) / "shoeverse_test.db"
if _tmp_db.exists():
    _tmp_db.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.as_posix()}"
os.environ["AUTO_SEED"] = "true"
os.environ["SECRET_KEY"] = "test-secret-key-for-shoeverse-32-chars-minimum"

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def get_auth_headers(client: TestClient, email: str, password: str) -> dict[str, str]:
    resp = client.post("/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_seeded_catalog(client: TestClient):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"

    brands = client.get("/brands").json()
    brand_names = {b["name"] for b in brands}
    expected_brands = {
        "Nike",
        "Adidas",
        "Puma",
        "Reebok",
        "New Balance",
        "Skechers",
        "Converse",
        "Vans",
        "Jordan",
        "Asics",
    }
    assert expected_brands.issubset(brand_names)

    categories = client.get("/categories").json()
    assert len(categories) >= 6

    sizes_us = client.get("/sizes?size_type=US").json()
    sizes_uk = client.get("/sizes?size_type=UK").json()
    sizes_eu = client.get("/sizes?size_type=EU").json()
    assert len(sizes_us) > 0 and len(sizes_uk) > 0 and len(sizes_eu) > 0


def test_auth_register_login_and_profile(client: TestClient):
    reg = client.post(
        "/auth/register",
        json={
            "first_name": "Jordan",
            "last_name": "Lee",
            "email": "jordan.lee@example.com",
            "password": "Password@123",
            "phone": "+1-555-0144",
        },
    )
    assert reg.status_code == 201, reg.text
    data = reg.json()
    assert data["user"]["email"] == "jordan.lee@example.com"
    assert data["user"]["role"] == "customer"
    headers = {"Authorization": f"Bearer {data['access_token']}"}

    prof = client.get("/auth/profile", headers=headers)
    assert prof.status_code == 200
    assert prof.json()["first_name"] == "Jordan"

    upd = client.patch(
        "/auth/profile",
        headers=headers,
        json={
            "phone": "+1-555-0188",
            "shipping_address": {
                "full_name": "Jordan Lee",
                "street": "100 Sneaker Ave",
                "city": "Portland",
                "state": "OR",
                "postal_code": "97209",
                "country": "United States",
            },
        },
    )
    assert upd.status_code == 200
    assert upd.json()["phone"] == "+1-555-0188"
    assert upd.json()["customer_profile"]["shipping_address"]["city"] == "Portland"


def test_products_filtering_sorting_and_detail(client: TestClient):
    res = client.get("/products?search=Nike&sort=price_asc&page=1&page_size=5")
    assert res.status_code == 200
    payload = res.json()
    assert payload["total"] >= 1
    first = payload["items"][0]

    detail = client.get(f"/products/{first['id']}")
    assert detail.status_code == 200
    assert detail.json()["id"] == first["id"]

    by_slug = client.get(f"/products/{first['slug']}")
    assert by_slug.status_code == 200


def test_cart_wishlist_checkout_order_and_review_flow(client: TestClient):
    headers = get_auth_headers(client, "alex@shoeverse.com", "Customer@123")
    products = client.get("/products?page_size=2").json()["items"]
    product = products[0]
    size_id = product["product_sizes"][0]["size_id"]

    # Wishlist
    w_add = client.post("/wishlist", headers=headers, json={"product_id": product["id"]})
    assert w_add.status_code == 201
    w_list = client.get("/wishlist", headers=headers).json()
    assert any(item["product_id"] == product["id"] for item in w_list)
    w_del = client.delete(f"/wishlist/{product['id']}", headers=headers)
    assert w_del.status_code == 200

    # Cart add & remove
    c_add = client.post(
        "/cart/add",
        headers=headers,
        json={"product_id": product["id"], "size_id": size_id, "quantity": 2},
    )
    assert c_add.status_code == 200, c_add.text
    cart = c_add.json()
    assert cart["total_items"] >= 2

    # Checkout
    order_resp = client.post(
        "/orders",
        headers=headers,
        json={
            "shipping_address": {
                "full_name": "Alex Mercer",
                "street": "742 Mercer St",
                "city": "New York",
                "state": "NY",
                "postal_code": "10012",
                "country": "United States",
            },
            "payment_method": "card",
        },
    )
    assert order_resp.status_code == 201, order_resp.text
    order = order_resp.json()
    assert order["payment_status"] == "paid"
    assert order["order_number"].startswith("SV-")

    # Order tracking
    order_detail = client.get(f"/orders/{order['id']}", headers=headers)
    assert order_detail.status_code == 200

    # Cart should now be empty
    cart_after = client.get("/cart", headers=headers).json()
    assert cart_after["total_items"] == 0

    # Review
    rev = client.post(
        "/reviews",
        headers=headers,
        json={
            "product_id": product["id"],
            "rating": 5,
            "comment": "Exceptional comfort and crisp build quality!",
        },
    )
    assert rev.status_code == 201
    revs = client.get(f"/reviews?product_id={product['id']}").json()
    assert len(revs) >= 1


def test_admin_endpoints_and_rbac(client: TestClient):
    cust_headers = get_auth_headers(client, "alex@shoeverse.com", "Customer@123")
    forbidden = client.get("/admin/dashboard", headers=cust_headers)
    assert forbidden.status_code == 403

    admin_headers = get_auth_headers(client, "admin@shoeverse.com", "Admin@123")
    dash = client.get("/admin/dashboard", headers=admin_headers)
    assert dash.status_code == 200
    assert dash.json()["total_products"] >= 12

    report = client.get("/admin/reports/sales", headers=admin_headers)
    assert report.status_code == 200

    users = client.get("/admin/users", headers=admin_headers)
    assert users.status_code == 200
    assert len(users.json()) >= 2

    # Admin product create & delete
    brands = client.get("/brands").json()
    cats = client.get("/categories").json()
    sizes = client.get("/sizes?size_type=US").json()
    colors = client.get("/colors").json()

    created = client.post(
        "/products",
        headers=admin_headers,
        json={
            "brand_id": brands[0]["id"],
            "category_id": cats[0]["id"],
            "name": "Test Prototype Runner X",
            "description": "High-performance test sneaker for admin CRUD validation.",
            "price": "180.00",
            "discount_price": "149.00",
            "gender": "unisex",
            "sku": "TEST-PRO-999",
            "featured": True,
            "images": [{"image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff", "is_primary": True}],
            "sizes": [{"size_id": sizes[0]["id"], "stock": 15}],
            "color_ids": [colors[0]["id"]],
        },
    )
    assert created.status_code == 201, created.text
    prod_id = created.json()["id"]

    deleted = client.delete(f"/products/{prod_id}", headers=admin_headers)
    assert deleted.status_code == 200
