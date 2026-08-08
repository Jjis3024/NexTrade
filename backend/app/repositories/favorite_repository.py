from sqlalchemy.orm import Session, joinedload
from app.models.favorite import Favorite
from app.models.item import Item


class FavoriteRepository:

    @staticmethod
    def toggle_favorite(db: Session, user_id: str, item_id: str) -> bool:
        existing = (
            db.query(Favorite)
            .filter(
                Favorite.user_id == user_id,
                Favorite.item_id == item_id
            )
            .first()
        )

        if existing:
            db.delete(existing)
            db.commit()
            return False  # Now unfavorited
        else:
            fav = Favorite(user_id=user_id, item_id=item_id)
            db.add(fav)
            db.commit()
            return True  # Now favorited

    @staticmethod
    def get_user_favorite_item_ids(db: Session, user_id: str):
        favs = (
            db.query(Favorite.item_id)
            .filter(Favorite.user_id == user_id)
            .all()
        )
        return [f.item_id for f in favs]

    @staticmethod
    def get_user_favorite_items(db: Session, user_id: str):
        favs = (
            db.query(Favorite)
            .options(
                joinedload(Favorite.item).joinedload(Item.owner)
            )
            .filter(Favorite.user_id == user_id)
            .order_by(Favorite.created_at.desc())
            .all()
        )
        return [f.item for f in favs if f.item]
