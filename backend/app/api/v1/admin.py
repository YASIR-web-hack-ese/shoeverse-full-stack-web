from typing import Optional
import uuid
from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy.orm import Session
from app.api.v1.deps import require_admin
from app.core.cloudinary_service import cloudinary_service
from app.core.database import get_db
from app.core.exceptions import BadRequestException
from app.models.user import User
from app.schemas.commerce import (
    AdminDashboardStatsOut,
    AdminUserOut,
    AdminUserUpdateRequest,
    SalesReportOut,
)
from app.services.admin_service import AdminService

router = APIRouter(prefix="/admin", tags=["Admin"])
uploads_router = APIRouter(prefix="/uploads", tags=["Uploads"])


@router.get("/dashboard", response_model=AdminDashboardStatsOut)
def get_dashboard_stats(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminDashboardStatsOut:
    return AdminService(db).get_dashboard_stats()


@router.get("/reports/sales", response_model=SalesReportOut)
def get_sales_report(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> SalesReportOut:
    return AdminService(db).get_sales_report()


@router.get("/users", response_model=list[AdminUserOut])
def list_users(
    search: Optional[str] = Query(default=None),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[AdminUserOut]:
    return AdminService(db).list_users(search=search)


@router.patch("/users/{user_id}", response_model=AdminUserOut)
def update_user(
    user_id: uuid.UUID,
    payload: AdminUserUpdateRequest,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminUserOut:
    return AdminService(db).update_user(user_id, payload)


@uploads_router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    _: User = Depends(require_admin),
) -> dict[str, str]:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise BadRequestException("Only image uploads are allowed")
    return await cloudinary_service.upload_image(file)
