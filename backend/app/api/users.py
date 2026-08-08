from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.deps import get_db
from app.repositories.user_repository import UserRepository
from app.repositories.item_repository import ItemRepository

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/{user_id}/public")
def get_public_user_profile(
    user_id: str,
    db: Session = Depends(get_db)
):
    user = UserRepository.get_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    return {
        "id": user.id,
        "full_name": user.full_name,
        "username": user.username,
        "created_at": user.created_at,
    }


@router.get("/{user_id}/items")
def get_user_items(
    user_id: str,
    db: Session = Depends(get_db)
):
    return ItemRepository.get_by_owner(db, user_id)
