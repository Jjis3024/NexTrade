from sqlalchemy.orm import Session, joinedload
from app.models.trade_offer import TradeOffer


class TradeOfferRepository:

    @staticmethod
    def create(db: Session, offer: TradeOffer):
        db.add(offer)
        db.commit()
        db.refresh(offer)
        return offer

    @staticmethod
    def get_by_id(db: Session, offer_id: str):
        return (
            db.query(TradeOffer)
            .options(
                joinedload(TradeOffer.sender),
                joinedload(TradeOffer.receiver),
                joinedload(TradeOffer.offered_item),
                joinedload(TradeOffer.requested_item)
            )
            .filter(TradeOffer.id == offer_id)
            .first()
        )

    @staticmethod
    def get_sent_by_user(db: Session, user_id: str):
        return (
            db.query(TradeOffer)
            .options(
                joinedload(TradeOffer.sender),
                joinedload(TradeOffer.receiver),
                joinedload(TradeOffer.offered_item),
                joinedload(TradeOffer.requested_item)
            )
            .filter(TradeOffer.sender_id == user_id)
            .order_by(TradeOffer.created_at.desc())
            .all()
        )

    @staticmethod
    def get_received_by_user(db: Session, user_id: str):
        return (
            db.query(TradeOffer)
            .options(
                joinedload(TradeOffer.sender),
                joinedload(TradeOffer.receiver),
                joinedload(TradeOffer.offered_item),
                joinedload(TradeOffer.requested_item)
            )
            .filter(TradeOffer.receiver_id == user_id)
            .order_by(TradeOffer.created_at.desc())
            .all()
        )

    @staticmethod
    def update_status(db: Session, offer: TradeOffer, status: str):
        offer.status = status
        db.commit()
        db.refresh(offer)
        return offer

    @staticmethod
    def delete(db: Session, offer: TradeOffer):
        db.delete(offer)
        db.commit()