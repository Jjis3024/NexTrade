from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageResponse
from app.repositories.message_repository import MessageRepository
from app.repositories.trade_offer_repository import TradeOfferRepository
from app.core.dependencies import get_current_user

router = APIRouter(
    prefix="/offers",
    tags=["Trade Messages"]
)


from app.repositories.notification_repository import NotificationRepository

@router.post("/{offer_id}/messages", response_model=MessageResponse)
def create_message(
    offer_id: str,
    data: MessageCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    offer = TradeOfferRepository.get_by_id(db, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Trade offer not found.")

    if current_user.id not in (offer.sender_id, offer.receiver_id):
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to message on this trade offer."
        )

    if not data.content.strip():
        raise HTTPException(status_code=400, detail="Message content cannot be empty.")

    message = Message(
        offer_id=offer_id,
        sender_id=current_user.id,
        content=data.content.strip()
    )

    created = MessageRepository.create(db, message)

    recipient_id = offer.receiver_id if current_user.id == offer.sender_id else offer.sender_id
    NotificationRepository.create(
        db,
        user_id=recipient_id,
        title=f"New Message from {current_user.full_name} 💬",
        message=data.content.strip()[:60] + ("..." if len(data.content.strip()) > 60 else ""),
        link="/trade-offers"
    )

    return created


@router.get("/{offer_id}/messages", response_model=List[MessageResponse])
def get_messages(
    offer_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    offer = TradeOfferRepository.get_by_id(db, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Trade offer not found.")

    if current_user.id not in (offer.sender_id, offer.receiver_id):
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to view messages for this trade offer."
        )

    return MessageRepository.get_by_offer_id(db, offer_id)
