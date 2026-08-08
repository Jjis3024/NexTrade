import uuid
from datetime import datetime

from sqlalchemy import Column, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database.base import Base


class Favorite(Base):
    __tablename__ = "favorites"

    id = Column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    user_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    item_id = Column(
        String,
        ForeignKey("items.id"),
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    __table_args__ = (
        UniqueConstraint("user_id", "item_id", name="uq_user_item_favorite"),
    )

    user = relationship("User", backref="favorites")
    item = relationship("Item", backref="favorited_by")
