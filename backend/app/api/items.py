from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.deps import get_db
from app.models.item import Item
from app.schemas.item import ItemCreate, ItemUpdate
from app.repositories.item_repository import ItemRepository
from app.core.dependencies import get_current_user, get_current_user_optional

router = APIRouter(
    prefix="/items",
    tags=["Items"]
)


@router.post("/")
def create_item(
    data: ItemCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    item = Item(
        owner_id=current_user.id,
        title=data.title,
        description=data.description,
        category=data.category,
        condition=data.condition,
        location=data.location,
        desired_exchange=data.desired_exchange,
        images=data.images or [],
        estimated_value=data.estimated_value
    )

    return ItemRepository.create(
        db,
        item
    )


@router.get("/")
def get_items(
    q: Optional[str] = None,
    category: Optional[str] = None,
    condition: Optional[str] = None,
    location: Optional[str] = None,
    exclude_my: Optional[bool] = False,
    min_value: Optional[float] = None,
    max_value: Optional[float] = None,
    sort_by: Optional[str] = "newest",
    current_user=Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    exclude_owner_id = current_user.id if (exclude_my and current_user) else None

    return ItemRepository.get_all(
        db=db,
        query_str=q,
        category=category,
        condition=condition,
        location=location,
        exclude_owner_id=exclude_owner_id,
        min_value=min_value,
        max_value=max_value,
        sort_by=sort_by
    )

@router.delete("/{item_id}")
def delete_item(
    item_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = ItemRepository.delete(
        db,
        item_id,
        current_user.id
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )

    return {
        "message": "Item deleted successfully"
    }


@router.get("/my")
def get_my_items(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ItemRepository.get_by_owner(
        db,
        current_user.id
    )
@router.get("/{item_id}")
def get_item(
    item_id: str,
    db: Session = Depends(get_db)
):

    item = ItemRepository.get_by_id(
        db,
        item_id
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )

    return item


@router.put("/{item_id}")
def update_item(
    item_id: str,
    data: ItemUpdate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    item = ItemRepository.get_by_id(
        db,
        item_id
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )

    if item.owner_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not allowed"
        )

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(item, key, value)

    ItemRepository.update(db)

    return item

