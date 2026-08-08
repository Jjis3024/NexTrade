import uuid
from datetime import datetime

from sqlalchemy import (
    Column,
    String,
    DateTime,
    ForeignKey,
    Text,
    Float
)
from sqlalchemy.orm import relationship

from app.database.base import Base


class TradeOffer(Base):
    __tablename__ = "trade_offers"

    id = Column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    sender_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False
    )

    receiver_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False
    )

    offered_item_id = Column(
        String,
        ForeignKey("items.id"),
        nullable=False
    )

    requested_item_id = Column(
        String,
        ForeignKey("items.id"),
        nullable=False
    )

    message = Column(
        Text
    )

    cash_topup = Column(
        Float,
        default=0.0,
        nullable=True
    )

    status = Column(
        String(50),
        default="pending"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])
    offered_item = relationship("Item", foreign_keys=[offered_item_id])
    requested_item = relationship("Item", foreign_keys=[requested_item_id])