from sqlalchemy import Column, Integer, String, Boolean, DateTime, func
from app.database import Base


class OfferBanner(Base):
    __tablename__ = "offer_banners"

    id = Column(Integer, primary_key=True, index=True)
    image_url = Column(String(1000), nullable=False)
    storage_path = Column(String(500), nullable=False, unique=True)
    is_active = Column(Boolean, nullable=False, default=True, server_default="true")
    sort_order = Column(Integer, nullable=False, default=0, server_default="0")
    # discount_percent is the minimum qualifying discount; applies_to stores comma-separated category keys.
    discount_percent = Column(Integer, nullable=False, default=0, server_default="0")
    max_discount_percent = Column(Integer, nullable=False, default=100, server_default="100")
    applies_to = Column(String(255), nullable=False, default="all", server_default="all")
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())
