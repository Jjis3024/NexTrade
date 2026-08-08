from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List

from app.database.deps import get_db
from app.models.trade_offer import TradeOffer
from app.models.item import Item
from app.schemas.trade_offer import TradeOfferCreate
from app.repositories.trade_offer_repository import TradeOfferRepository
from app.repositories.item_repository import ItemRepository
from app.repositories.notification_repository import NotificationRepository
from app.core.dependencies import get_current_user

router = APIRouter(
    prefix="/offers",
    tags=["Trade Offers"]
)

@router.post("/")
def create_offer(
    data: TradeOfferCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify offered item exists and belongs to current user
    offered_item = ItemRepository.get_by_id(db, data.offered_item_id)
    if not offered_item or offered_item.owner_id != current_user.id:
        raise HTTPException(status_code=400, detail="You do not own the offered item.")

    # Verify requested item exists
    requested_item = ItemRepository.get_by_id(db, data.requested_item_id)
    if not requested_item:
        raise HTTPException(status_code=404, detail="Requested item not found.")

    if requested_item.owner_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot request your own item.")

    receiver_id = data.receiver_id or requested_item.owner_id

    offer = TradeOffer(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        offered_item_id=data.offered_item_id,
        requested_item_id=data.requested_item_id,
        message=data.message or "",
        cash_topup=data.cash_topup or 0.0,
        status="pending"
    )

    created_offer = TradeOfferRepository.create(db, offer)

    # Notify receiver
    NotificationRepository.create(
        db,
        user_id=receiver_id,
        title="New Trade Offer Received! 🤝",
        message=f"{current_user.full_name} proposed trading '{offered_item.title}' for your '{requested_item.title}'.",
        link="/trade-offers"
    )

    return created_offer


@router.get("/stats")
def get_offer_stats(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Return accurate dashboard stats for the current user."""
    uid = current_user.id

    # Pending = offers the user received and hasn't responded to yet
    pending_count = (
        db.query(TradeOffer)
        .filter(
            TradeOffer.receiver_id == uid,
            TradeOffer.status == "pending"
        )
        .count()
    )

    # Traded = distinct accepted offers where user was sender OR receiver
    traded_count = (
        db.query(TradeOffer)
        .filter(
            or_(
                TradeOffer.sender_id == uid,
                TradeOffer.receiver_id == uid
            ),
            TradeOffer.status == "accepted"
        )
        .count()
    )

    return {
        "pending_count": pending_count,
        "traded_count": traded_count,
    }


@router.get("/sent")
def get_sent_offers(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return TradeOfferRepository.get_sent_by_user(db, current_user.id)


@router.get("/received")
def get_received_offers(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return TradeOfferRepository.get_received_by_user(db, current_user.id)


@router.put("/{offer_id}/accept")
def accept_offer(
    offer_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    offer = TradeOfferRepository.get_by_id(db, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found.")

    if offer.receiver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the receiver can accept this offer.")

    if offer.status != "pending":
        raise HTTPException(status_code=400, detail=f"Cannot accept offer with status '{offer.status}'.")

    # Update offer status
    TradeOfferRepository.update_status(db, offer, "accepted")

    # Update item statuses to traded
    if offer.offered_item:
        offer.offered_item.status = "traded"
    if offer.requested_item:
        offer.requested_item.status = "traded"
    db.commit()

    # Notify sender
    NotificationRepository.create(
        db,
        user_id=offer.sender_id,
        title="Trade Offer Accepted! 🎉",
        message=f"{current_user.full_name} accepted your trade proposal for '{offer.requested_item.title if offer.requested_item else 'Item'}'.",
        link="/trade-offers"
    )

    return {"message": "Trade offer accepted successfully!"}


@router.put("/{offer_id}/reject")
def reject_offer(
    offer_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    offer = TradeOfferRepository.get_by_id(db, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found.")

    if offer.receiver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the receiver can decline this offer.")

    TradeOfferRepository.update_status(db, offer, "rejected")

    # Notify sender
    NotificationRepository.create(
        db,
        user_id=offer.sender_id,
        title="Trade Offer Declined",
        message=f"{current_user.full_name} declined your trade proposal.",
        link="/trade-offers"
    )

    return {"message": "Trade offer declined."}


@router.delete("/{offer_id}")
def cancel_offer(
    offer_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    offer = TradeOfferRepository.get_by_id(db, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found.")

    if offer.sender_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the sender can cancel this offer.")

    TradeOfferRepository.delete(db, offer)
    return {"message": "Trade offer cancelled."}