from pydantic import BaseModel
from datetime import datetime


class FavoriteToggleResponse(BaseModel):
    is_favorited: bool
    message: str
