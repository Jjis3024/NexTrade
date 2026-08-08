from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class MessageCreate(BaseModel):
    content: str


class SenderOut(BaseModel):
    id: str
    username: str
    full_name: str

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    id: str
    offer_id: str
    sender_id: str
    content: str
    created_at: datetime
    sender: Optional[SenderOut] = None

    class Config:
        from_attributes = True
