from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.schemas.notification import NotificationResponse, NotificationListSummary
from app.repositories.notification_repository import NotificationRepository
from app.core.dependencies import get_current_user

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


@router.get("/", response_model=NotificationListSummary)
def get_notifications(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notifications = NotificationRepository.get_by_user(db, current_user.id)
    unread_count = NotificationRepository.get_unread_count(db, current_user.id)
    return {
        "unread_count": unread_count,
        "notifications": notifications
    }


@router.put("/{notification_id}/read")
def mark_notification_read(
    notification_id: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notif = NotificationRepository.mark_as_read(db, notification_id, current_user.id)
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return {"message": "Marked as read."}


@router.put("/read-all")
def mark_all_notifications_read(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    NotificationRepository.mark_all_as_read(db, current_user.id)
    return {"message": "All notifications marked as read."}
