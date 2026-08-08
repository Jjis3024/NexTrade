import uuid
from datetime import datetime

from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database.base import Base


class Review(Base):
    __tablename__ = "reviews"

    id = Column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    offer_id = Column(
        String,
        ForeignKey("trade_offers.id"),
        nullable=False,
        index=True
    )

    reviewer_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False
    )

    reviewee_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False
    )

    rating = Column(
        Integer,
        nullable=False
    )

    comment = Column(
        Text,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    # Each user can review once per offer
    __table_args__ = (
        UniqueConstraint("offer_id", "reviewer_id", name="uq_offer_reviewer"),
    )

    offer = relationship("TradeOffer", backref="reviews")
    reviewer = relationship("User", foreign_keys=[reviewer_id])
    reviewee = relationship("User", foreign_keys=[reviewee_id])
