import uuid
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.api.v1.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.commerce import (
    ReviewCreateRequest,
    ReviewOut,
    WishlistAddRequest,
    WishlistItemOut,
)
from app.schemas.common import MessageResponse
from app.services.commerce_service import CommerceService

wishlist_router = APIRouter(prefix="/wishlist", tags=["Wishlist"])
reviews_router = APIRouter(prefix="/reviews", tags=["Reviews"])


@wishlist_router.get("", response_model=list[WishlistItemOut])
def list_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WishlistItemOut]:
    return CommerceService(db).list_wishlist(current_user)


@wishlist_router.post("", response_model=WishlistItemOut, status_code=status.HTTP_201_CREATED)
def add_to_wishlist(
    payload: WishlistAddRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WishlistItemOut:
    return CommerceService(db).add_to_wishlist(current_user, payload)


@wishlist_router.delete("/{product_id}", response_model=MessageResponse)
def remove_from_wishlist(
    product_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    CommerceService(db).remove_from_wishlist(current_user, product_id)
    return MessageResponse(message="Removed from wishlist")


@reviews_router.get("", response_model=list[ReviewOut])
def list_reviews(
    product_id: uuid.UUID = Query(...),
    db: Session = Depends(get_db),
) -> list[ReviewOut]:
    return CommerceService(db).list_reviews(product_id)


@reviews_router.get("/{product_id}", response_model=list[ReviewOut])
def list_reviews_for_product(
    product_id: uuid.UUID,
    db: Session = Depends(get_db),
) -> list[ReviewOut]:
    return CommerceService(db).list_reviews(product_id)


@reviews_router.post("", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    payload: ReviewCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ReviewOut:
    return CommerceService(db).create_review(current_user, payload)
