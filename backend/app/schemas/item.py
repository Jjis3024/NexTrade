from pydantic import BaseModel
from typing import Optional, List


class ItemCreate(BaseModel):
    title: str
    description: str
    category: str
    condition: str
    location: Optional[str] = None
    desired_exchange: Optional[str] = None
    images: Optional[List[str]] = []
    estimated_value: Optional[str] = None


class ItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    condition: Optional[str] = None
    location: Optional[str] = None
    desired_exchange: Optional[str] = None
    images: Optional[List[str]] = None
    estimated_value: Optional[str] = None
    status: Optional[str] = None


class ItemResponse(BaseModel):
    id: str
    owner_id: str
    title: str
    description: str
    category: str
    condition: str
    location: Optional[str] = None
    desired_exchange: Optional[str] = None
    images: Optional[List[str]] = []
    estimated_value: Optional[str] = None
    status: str

    class Config:
        from_attributes = True