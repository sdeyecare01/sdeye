from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class OfferBannerSchema(BaseModel):
    id: int
    image_url: str
    is_active: bool
    sort_order: int
    discount_percent: int
    max_discount_percent: int
    applies_to: str
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


class OfferBannerUpdate(BaseModel):
    is_active: bool | None = None
    sort_order: int | None = Field(default=None, ge=0, le=1000)
    discount_percent: int | None = Field(default=None, ge=0, le=100)
    max_discount_percent: int | None = Field(default=None, ge=0, le=100)
    applies_to: str | None = None
