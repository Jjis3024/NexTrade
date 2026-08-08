from pydantic import BaseModel
from typing import Optional


class TradeOfferCreate(BaseModel):
    receiver_id: Optional[str] = None
    offered_item_id: str
    requested_item_id: str
    message: Optional[str] = ""
    cash_topup: Optional[float] = 0.0




class TradeOfferResponse(BaseModel):
    id: str
    sender_id: str
    receiver_id: str
    status: str

    class Config:
        from_attributes = True