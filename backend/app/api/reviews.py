from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.models.review import Review
from app.schemas.review import ReviewCreate, ReviewResponse, UserRatingSummary
from app.repositories.review_repository import ReviewRepository
from app.repositories.trade_offer_repository import TradeOfferRepository
from app.core.dependencies import get_current_user

router = APIRouter(
    tags=["Trade Reviews"]
)


@router.post("/offers/{offer_id}/reviews", response_model=ReviewResponse)
def create_review(
    offer_id: str,
    data: ReviewCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    offer = TradeOfferRepository.get_by_id(db, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Trade offer not found.")

    if offer.status != "accepted":
        raise HTTPException(status_code=400, detail="Reviews can only be submitted for accepted trades.")

    if current_user.id not in (offer.sender_id, offer.receiver_id):
        raise HTTPException(status_code=403, detail="You are not a participant in this trade.")

    existing = ReviewRepository.get_existing_review(db, offer_id, current_user.id)
    if existing:
        raise HTTPException(status_code=400, detail="You have already submitted a review for this trade.")

    reviewee_id = offer.receiver_id if current_user.id == offer.sender_id else offer.sender_id

    review = Review(
        offer_id=offer_id,
        reviewer_id=current_user.id,
        reviewee_id=reviewee_id,
        rating=data.rating,
        comment=data.comment.strip() if data.comment else None
    )

    return ReviewRepository.create(db, review)


@router.get("/users/{user_id}/reviews", response_model=List[ReviewResponse])
def get_user_reviews(
    user_id: str,
    db: Session = Depends(get_db)
):
    return ReviewRepository.get_user_reviews(db, user_id)


@router.get("/users/{user_id}/rating-summary", response_model=UserRatingSummary)
def get_user_rating_summary(
    user_id: str,
    db: Session = Depends(get_db)
):
    return ReviewRepository.get_user_rating_summary(db, user_id)


@router.get("/offers/{offer_id}/reviews", response_model=List[ReviewResponse])
def get_offer_reviews(
    offer_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ReviewRepository.get_reviews_for_offer(db, offer_id)
