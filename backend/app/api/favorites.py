from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.schemas.favorite import FavoriteToggleResponse
from app.schemas.item import ItemResponse
from app.repositories.favorite_repository import FavoriteRepository
from app.repositories.item_repository import ItemRepository
from app.core.dependencies import get_current_user

router = APIRouter(
    prefix="/favorites",
    tags=["Favorites & Wishlist"]
)


@router.post("/{item_id}", response_model=FavoriteToggleResponse)
def toggle_favorite(
    item_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = ItemRepository.get_by_id(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")

    is_fav = FavoriteRepository.toggle_favorite(db, current_user.id, item_id)
    return {
        "is_favorited": is_fav,
        "message": "Item added to favorites." if is_fav else "Item removed from favorites."
    }


@router.get("/ids", response_model=List[str])
def get_favorite_item_ids(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return FavoriteRepository.get_user_favorite_item_ids(db, current_user.id)


@router.get("/", response_model=List[ItemResponse])
def get_user_favorites(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return FavoriteRepository.get_user_favorite_items(db, current_user.id)
