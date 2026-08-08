from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


class UserMini(BaseModel):
    id: str
    username: str
    full_name: str

    class Config:
        from_attributes = True


class ReviewResponse(BaseModel):
    id: str
    offer_id: str
    reviewer_id: str
    reviewee_id: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime
    reviewer: Optional[UserMini] = None
    reviewee: Optional[UserMini] = None

    class Config:
        from_attributes = True


class UserRatingSummary(BaseModel):
    average_rating: float
    total_reviews: int
