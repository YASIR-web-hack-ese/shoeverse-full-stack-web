import uuid
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api.v1.deps import get_current_user, require_admin
from app.core.database import get_db
from app.models.user import User
from app.schemas.commerce import CheckoutRequest, OrderOut, OrderStatusUpdateRequest
from app.services.commerce_service import CommerceService

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("", response_model=list[OrderOut])
def list_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[OrderOut]:
    return CommerceService(db).list_orders(current_user)


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def checkout_order(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OrderOut:
    return CommerceService(db).checkout(current_user, payload)


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OrderOut:
    return CommerceService(db).get_order(current_user, order_id)


@router.patch("/{order_id}", response_model=OrderOut)
def update_order_status(
    order_id: uuid.UUID,
    payload: OrderStatusUpdateRequest,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> OrderOut:
    return CommerceService(db).update_order_status(order_id, payload)
