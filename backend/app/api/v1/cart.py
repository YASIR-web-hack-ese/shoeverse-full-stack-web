import uuid
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.api.v1.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.commerce import CartItemAddRequest, CartItemUpdateRequest, CartOut
from app.services.commerce_service import CommerceService

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("", response_model=CartOut)
def get_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    return CommerceService(db).get_cart(current_user)


@router.post("/add", response_model=CartOut)
def add_to_cart(
    payload: CartItemAddRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    return CommerceService(db).add_to_cart(current_user, payload)


@router.patch("/item/{item_id}", response_model=CartOut)
def update_cart_item(
    item_id: uuid.UUID,
    payload: CartItemUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    return CommerceService(db).update_cart_item(current_user, item_id, payload)


@router.delete("/remove/{item_id}", response_model=CartOut)
def remove_cart_item_by_path(
    item_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    return CommerceService(db).remove_from_cart(current_user, item_id)


@router.delete("/remove", response_model=CartOut)
def remove_cart_item_by_query(
    item_id: uuid.UUID = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CartOut:
    return CommerceService(db).remove_from_cart(current_user, item_id)
