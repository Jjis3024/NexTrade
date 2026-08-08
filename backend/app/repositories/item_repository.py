from sqlalchemy.orm import Session
from sqlalchemy import or_, func
import re
from typing import Optional

from app.models.item import Item


def _parse_numeric_value(val: Optional[str]) -> Optional[float]:
    if not val:
        return None
    cleaned = re.sub(r"[^\d.]", "", str(val))
    try:
        return float(cleaned) if cleaned else None
    except ValueError:
        return None


class ItemRepository:
   
    @staticmethod
    def get_by_owner(db: Session, owner_id: str):
        return (
            db.query(Item)
            .filter(Item.owner_id == owner_id)
            .order_by(Item.created_at.desc())
            .all()
        )

    @staticmethod
    def create(db: Session, item: Item):
        db.add(item)
        db.commit()
        db.refresh(item)
        return item

    @staticmethod
    def get_all(
        db: Session,
        query_str: Optional[str] = None,
        category: Optional[str] = None,
        condition: Optional[str] = None,
        location: Optional[str] = None,
        exclude_owner_id: Optional[str] = None,
        status: Optional[str] = "available",
        min_value: Optional[float] = None,
        max_value: Optional[float] = None,
        sort_by: Optional[str] = "newest"
    ):
        query = db.query(Item)

        if status:
            query = query.filter(Item.status == status)

        if exclude_owner_id:
            query = query.filter(Item.owner_id != exclude_owner_id)

        if category and category != "All":
            query = query.filter(func.lower(Item.category) == category.lower())

        if condition and condition != "All":
            query = query.filter(func.lower(Item.condition) == condition.lower())

        if location:
            query = query.filter(Item.location.ilike(f"%{location}%"))

        if query_str:
            search_pattern = f"%{query_str}%"
            query = query.filter(
                or_(
                    Item.title.ilike(search_pattern),
                    Item.description.ilike(search_pattern),
                    Item.desired_exchange.ilike(search_pattern)
                )
            )

        if sort_by == "title":
            query = query.order_by(Item.title.asc())
        else:
            query = query.order_by(Item.created_at.desc())

        items = query.all()

        if min_value is not None:
            items = [
                item for item in items
                if (val := _parse_numeric_value(item.estimated_value)) is not None and val >= min_value
            ]

        if max_value is not None:
            items = [
                item for item in items
                if (val := _parse_numeric_value(item.estimated_value)) is not None and val <= max_value
            ]

        if sort_by == "value_high":
            items.sort(
                key=lambda item: _parse_numeric_value(item.estimated_value) or -1.0,
                reverse=True
            )
        elif sort_by == "value_low":
            items.sort(
                key=lambda item: _parse_numeric_value(item.estimated_value) if _parse_numeric_value(item.estimated_value) is not None else float("inf")
            )

        return items

    @staticmethod
    def get_by_id(db: Session, item_id: str):
        return (
            db.query(Item)
            .filter(Item.id == item_id)
            .first()
        )

    @staticmethod
    def update(db: Session):
        db.commit()

    
    @staticmethod
    def delete(db: Session, item_id: str, owner_id: str):
        item = (
            db.query(Item)
            .filter(
            Item.id == item_id,
            Item.owner_id == owner_id
                )
            .first()
            )

        if not item:
            return None

        db.delete(item)
        db.commit()

        return item
