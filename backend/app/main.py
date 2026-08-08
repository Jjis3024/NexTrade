import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app.database.base import Base
from app.database.session import engine

from app.models.user import User
from app.models.item import Item
from app.models.trade_offer import TradeOffer
from app.models.message import Message
from app.models.review import Review
from app.models.notification import Notification
from app.models.favorite import Favorite
from app.api.trade_offers import router as offer_router
from app.api.auth import router as auth_router
from app.api.items import router as item_router
from app.api.upload import router as upload_router
from app.api.messages import router as message_router
from app.api.reviews import router as review_router
from app.api.notifications import router as notification_router
from app.api.favorites import router as favorite_router
from app.api.users import router as user_router


from sqlalchemy import text

Base.metadata.create_all(bind=engine)

# Auto-migrate missing columns on existing tables
with engine.begin() as conn:
    try:
        conn.execute(text("ALTER TABLE trade_offers ADD COLUMN IF NOT EXISTS cash_topup DOUBLE PRECISION DEFAULT 0.0;"))
    except Exception as e:
        print(f"Migration notice: {e}")
    try:
        conn.execute(text("ALTER TABLE notifications ADD COLUMN IF NOT EXISTS link VARCHAR(255);"))
    except Exception as e:
        print(f"Migration notice: {e}")


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(offer_router)
app.include_router(auth_router)
app.include_router(item_router)
app.include_router(upload_router)
app.include_router(message_router)
app.include_router(review_router)
app.include_router(notification_router)
app.include_router(favorite_router)
app.include_router(user_router)


@app.get("/")
def root():
    return {
        "message": "NexTrade Running"
    }