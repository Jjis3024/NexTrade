import uuid
from datetime import datetime

from sqlalchemy import (
    Column,
    String,
    DateTime,
    Text,
    ForeignKey,
    JSON
)

from app.database.base import Base
from sqlalchemy.orm import relationship

class Item(Base):
    __tablename__ = "items"

    owner = relationship(
        "User",
        back_populates="items"
    )

    id = Column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    owner_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False
    )

    title = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    category = Column(
        String(100),
        nullable=False
    )

    condition = Column(
        String(50),
        nullable=False
    )

    location = Column(
        String(255),
        nullable=True
    )

    desired_exchange = Column(
        Text,
        nullable=True
    )

    images = Column(
        JSON,
        default=list
    )

    estimated_value = Column(
        String(50),
        nullable=True
    )

    status = Column(
        String(50),
        default="available"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )