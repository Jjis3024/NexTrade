from sqlalchemy.orm import Session, joinedload
from app.models.message import Message


class MessageRepository:

    @staticmethod
    def create(db: Session, message: Message):
        db.add(message)
        db.commit()
        db.refresh(message)
        return message

    @staticmethod
    def get_by_offer_id(db: Session, offer_id: str):
        return (
            db.query(Message)
            .options(joinedload(Message.sender))
            .filter(Message.offer_id == offer_id)
            .order_by(Message.created_at.asc())
            .all()
        )
