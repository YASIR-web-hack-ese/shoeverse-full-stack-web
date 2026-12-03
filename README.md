# ShoeVerse - Full-Stack Sneakers E-Commerce Platform

A production-ready full-stack modern sneakers e-commerce web application built with **Next.js 15**, **React**, **TypeScript**, **Tailwind CSS**, **ShadCN UI**, **Zustand**, **FastAPI**, **SQLAlchemy**, **PostgreSQL**, **JWT + Google OAuth**, and **Cloudinary**.

## Project Structure

```text
shoeverse/
├── backend/                  # FastAPI + SQLAlchemy + PostgreSQL backend
│   ├── alembic/              # Database migrations
│   ├── app/
│   │   ├── api/v1/           # FastAPI route handlers & dependencies
│   │   ├── core/             # Config, DB session, JWT/OAuth security, Cloudinary
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── repositories/     # Data access layer (Repository Pattern)
│   │   ├── schemas/          # Pydantic v2 request/response schemas
│   │   ├── services/         # Business logic layer (Service Pattern)
│   │   ├── main.py           # FastAPI application entrypoint
│   │   └── seed.py           # Idempotent catalog & user seeder
│   ├── tests/                # Pytest integration & API tests
│   ├── Dockerfile
│   └── requirements.txt
├── database/
│   └── schema.sql            # Complete PostgreSQL DDL schema
├── frontend/                 # Next.js 15 App Router frontend
│   ├── src/
│   │   ├── app/              # Pages (Storefront, Catalog, Product, Checkout, Admin, Auth)
│   │   ├── components/       # UI primitives, Layout, Storefront, Admin components
│   │   ├── lib/              # API client, utils, types
│   │   └── store/            # Zustand stores (auth, cart, wishlist, ui)
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── .env.example
```

## Quick Start with Docker

```bash
cp .env.example .env
docker compose up --build
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Swagger / OpenAPI Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Local Development (Without Docker)

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate | macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
By default, if `DATABASE_URL` is not pointed at PostgreSQL, the backend supports PostgreSQL (`postgresql+psycopg://...`) in production and can run locally against SQLite (`sqlite:///./shoeverse.db`) for zero-setup development.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts (Seeded Automatically)
- **Admin**: `admin@shoeverse.com` / `Admin@123`
- **Customer**: `alex@shoeverse.com` / `Customer@123`

## API Endpoints Overview
- `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, `GET/PATCH /auth/profile`
- `GET/POST/PATCH/DELETE /brands`, `/brands/{id}`
- `GET/POST/PATCH/DELETE /categories`, `/categories/{id}`
- `GET/POST/PATCH/DELETE /products`, `/products/{id}` (filtering, sorting, searching, US/UK/EU sizes)
- `GET /cart`, `POST /cart/add`, `PATCH /cart/item/{item_id}`, `DELETE /cart/remove/{item_id}`
- `GET/POST /orders`, `GET/PATCH /orders/{id}`
- `GET/POST/DELETE /wishlist`
- `GET/POST /reviews`
- `GET /admin/dashboard`, `GET /admin/users`, `PATCH /admin/users/{id}`, `GET /admin/reports/sales`
