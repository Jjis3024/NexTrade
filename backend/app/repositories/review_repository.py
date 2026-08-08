from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from app.models.review import Review


class ReviewRepository:

    @staticmethod
    def create(db: Session, review: Review):
        db.add(review)
        db.commit()
        db.refresh(review)
        return review

    @staticmethod
    def get_existing_review(db: Session, offer_id: str, reviewer_id: str):
        return (
            db.query(Review)
            .filter(
                Review.offer_id == offer_id,
                Review.reviewer_id == reviewer_id
            )
            .first()
        )

    @staticmethod
    def get_reviews_for_offer(db: Session, offer_id: str):
        return (
            db.query(Review)
            .options(
                joinedload(Review.reviewer),
                joinedload(Review.reviewee)
            )
            .filter(Review.offer_id == offer_id)
            .all()
        )

    @staticmethod
    def get_user_reviews(db: Session, user_id: str):
        return (
            db.query(Review)
            .options(
                joinedload(Review.reviewer),
                joinedload(Review.reviewee)
            )
            .filter(Review.reviewee_id == user_id)
            .order_by(Review.created_at.desc())
            .all()
        )

    @staticmethod
    def get_user_rating_summary(db: Session, user_id: str):
        result = (
            db.query(
                func.avg(Review.rating).label("avg_rating"),
                func.count(Review.id).label("total_count")
            )
            .filter(Review.reviewee_id == user_id)
            .first()
        )

        avg_rating = round(float(result.avg_rating), 1) if result and result.avg_rating else 0.0
        total_count = result.total_count if result and result.total_count else 0

        return {
            "average_rating": avg_rating,
            "total_reviews": total_count
        }
