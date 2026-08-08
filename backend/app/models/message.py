import uuid
from datetime import datetime

from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.database.base import Base


class Message(Base):
    __tablename__ = "messages"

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

    sender_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False
    )

    content = Column(
        Text,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    offer = relationship("TradeOffer", backref="messages")
    sender = relationship("User", foreign_keys=[sender_id])
