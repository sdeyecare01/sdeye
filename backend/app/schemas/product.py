from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any


class ProductImageSchema(BaseModel):
    id: int
    image_url: str

    model_config = ConfigDict(from_attributes=True)


class ProductSchema(BaseModel):
    id: int

    name: str
    description: Optional[str] = None
    brand: Optional[str] = None
    category: str
    gender: Optional[str] = None

    price: float
    original_price: Optional[float] = None

    frame_type: Optional[str] = None
    frame_shape: Optional[str] = None
    frame_material: Optional[str] = None

    lens_type: Optional[str] = None
    lens_features: List[str] = Field(default_factory=list)

    frame_colors: List[str] = Field(default_factory=list)
    sizes: List[str] = Field(default_factory=list)

    specifications: Dict[str, Any] = Field(default_factory=dict)

    stock: int = 0
    is_featured: bool = False
    is_active: bool = True

    rating: float = 0
    review_count: int = 0

    images: List[ProductImageSchema] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    brand: Optional[str] = None
    category: str
    gender: Optional[str] = None

    price: float
    original_price: Optional[float] = None

    frame_type: Optional[str] = None
    frame_shape: Optional[str] = None
    frame_material: Optional[str] = None

    lens_type: Optional[str] = None
    lens_features: List[str] = Field(default_factory=list)

    frame_colors: List[str] = Field(default_factory=list)
    sizes: List[str] = Field(default_factory=list)

    specifications: Dict[str, Any] = Field(default_factory=dict)

    stock: int = 0
    is_featured: bool = False
    is_active: bool = True

    images: List[str] = Field(default_factory=list)
