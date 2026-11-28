from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    Boolean,
    JSON
)
from sqlalchemy.orm import relationship
from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    # Basic product information
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    brand = Column(String(100), nullable=True)
    category = Column(String(100), nullable=False)
    gender = Column(String(50), nullable=True)

    # Pricing
    price = Column(Numeric(10, 2), nullable=False)
    original_price = Column(Numeric(10, 2), nullable=True)

    # Eyewear frame attributes
    frame_type = Column(String(100), nullable=True)
    frame_shape = Column(String(100), nullable=True)
    frame_material = Column(String(100), nullable=True)

    # Lens attributes
    lens_type = Column(String(100), nullable=True)
    lens_features = Column(JSON, default=list, nullable=False)

    # Available product variants
    frame_colors = Column(JSON, default=list, nullable=False)
    sizes = Column(JSON, default=list, nullable=False)

    # Technical specifications
    specifications = Column(JSON, default=dict, nullable=False)

    # Inventory and product visibility
    stock = Column(Integer, default=0)
    is_featured = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    # Product ratings
    rating = Column(Numeric(2, 1), default=0)
    review_count = Column(Integer, default=0)

    # Product images
    images = relationship(
        "ProductImage",
        back_populates="product",
        cascade="all, delete-orphan"
    )
