
from decimal import Decimal, InvalidOperation
from typing import (
    Any,
    Dict,
    List,
    Literal,
    Optional,
)

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


ProductType = Literal[
    "eyewear",
    "contact_lens",
    "accessory",
]


# =====================================================
# COMMON VARIANT VALIDATION
# =====================================================

def normalize_power(value: Any) -> str:
    """
    Normalize prescription powers while preserving
    decimal precision in their string representation.
    """
    try:
        power = Decimal(str(value).strip())

        if not power.is_finite():
            raise ValueError("Power must be a finite number")

        return format(power, "f")

    except (InvalidOperation, TypeError, AttributeError):
        raise ValueError("Invalid lens power")


# =====================================================
# POWER LENS VARIANTS
# =====================================================

class PowerLensVariant(BaseModel):
    model_config = ConfigDict(extra="forbid")

    power: str
    price: float = Field(ge=0, allow_inf_nan=False)
    stock: int = Field(ge=0)

    @field_validator("power", mode="before")
    @classmethod
    def validate_power(cls, value):
        normalized = normalize_power(value)

        if Decimal(normalized) == 0:
            raise ValueError(
                "Power lenses must have a non-zero prescription"
            )

        return normalized


class PowerLensSpecifications(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lens_type: Literal["power"]
    variants: List[PowerLensVariant] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_unique_variants(self):
        powers = [Decimal(item.power) for item in self.variants]

        if len(powers) != len(set(powers)):
            raise ValueError(
                "Duplicate power lens variants are not allowed"
            )

        return self


# =====================================================
# COLOUR LENS VARIANTS
# =====================================================

class ColourLensVariant(BaseModel):
    model_config = ConfigDict(extra="forbid")

    colour: str = Field(min_length=1, max_length=100)

    power_type: Literal[
        "plano",
        "powered",
    ]

    power: str

    price: float = Field(ge=0, allow_inf_nan=False)

    stock: int = Field(ge=0)

    @field_validator("colour")
    @classmethod
    def validate_colour(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Colour cannot be empty")

        return value

    @field_validator("power", mode="before")
    @classmethod
    def validate_power(cls, value):
        return normalize_power(value)

    @model_validator(mode="after")
    def validate_power_type(self):
        power_value = Decimal(self.power)

        if self.power_type == "plano" and power_value != 0:
            raise ValueError(
                "Plano colour lenses must have 0.00 power"
            )

        if self.power_type == "powered" and power_value == 0:
            raise ValueError(
                "Powered colour lenses must have a non-zero power"
            )

        return self


class ColourLensSpecifications(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lens_type: Literal["colour"]
    variants: List[ColourLensVariant] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_unique_variants(self):
        combinations = [
            (
                item.colour.casefold(),
                item.power_type,
                Decimal(item.power),
            )
            for item in self.variants
        ]

        if len(combinations) != len(set(combinations)):
            raise ValueError(
                "Duplicate colour and power combinations are not allowed"
            )

        return self


# =====================================================
# CONTACT LENS SPECIFICATIONS VALIDATOR
# =====================================================

def validate_contact_lens_specifications(
    specifications: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Validate and normalize contact lens specifications.

    Supported:
    - Power lenses
    - Plano colour lenses
    - Powered colour lenses
    """

    if not isinstance(specifications, dict):
        raise ValueError(
            "Contact lens specifications must be a JSON object"
        )

    lens_type = specifications.get("lens_type")

    if lens_type == "power":
        validated = PowerLensSpecifications.model_validate(
            specifications
        )

    elif lens_type == "colour":
        validated = ColourLensSpecifications.model_validate(
            specifications
        )

    else:
        raise ValueError(
            "Contact lens lens_type must be 'power' or 'colour'"
        )

    return validated.model_dump()


# =====================================================
# PRODUCT IMAGE SCHEMA
# =====================================================

class ProductImageSchema(BaseModel):
    id: int
    image_url: str

    model_config = ConfigDict(from_attributes=True)


# =====================================================
# PRODUCT RESPONSE SCHEMA
# =====================================================

class ProductSchema(BaseModel):
    id: int

    # Basic information
    name: str
    description: Optional[str] = None
    brand: Optional[str] = None
    category: str
    gender: Optional[str] = None

    # Product classification
    product_type: ProductType = "eyewear"
    accessory_category_id: Optional[int] = None

    # Pricing
    price: float
    original_price: Optional[float] = None

    # Eyewear fields
    frame_type: Optional[str] = None
    frame_shape: Optional[str] = None
    frame_material: Optional[str] = None

    lens_type: Optional[str] = None
    lens_features: List[str] = Field(default_factory=list)

    frame_colors: List[str] = Field(default_factory=list)
    sizes: List[str] = Field(default_factory=list)

    # Product specifications
    specifications: Dict[str, Any] = Field(default_factory=dict)

    # Inventory
    stock: int = 0
    is_featured: bool = False
    is_active: bool = True
    is_offer: bool = False

    # Ratings
    rating: float = 0
    review_count: int = 0

    # Images
    images: List[ProductImageSchema] = Field(
        default_factory=list
    )

    model_config = ConfigDict(from_attributes=True)


# =====================================================
# PRODUCT CREATE SCHEMA
# =====================================================

class ProductCreate(BaseModel):

    name: str = Field(min_length=1, max_length=255)

    description: Optional[str] = None
    brand: Optional[str] = None

    category: str = Field(min_length=1, max_length=100)
    gender: Optional[str] = None

    # Product classification
    product_type: ProductType = "eyewear"

    accessory_category_id: Optional[int] = None

    # Pricing
    price: float = Field(ge=0, allow_inf_nan=False)
    original_price: Optional[float] = Field(
        default=None,
        ge=0,
        allow_inf_nan=False,
    )

    # Eyewear fields
    frame_type: Optional[str] = None
    frame_shape: Optional[str] = None
    frame_material: Optional[str] = None

    lens_type: Optional[str] = None

    lens_features: List[str] = Field(
        default_factory=list
    )

    frame_colors: List[str] = Field(
        default_factory=list
    )

    sizes: List[str] = Field(
        default_factory=list
    )

    # Specifications
    specifications: Dict[str, Any] = Field(
        default_factory=dict
    )

    # Inventory
    stock: int = Field(default=0, ge=0)

    is_featured: bool = False
    is_active: bool = True
    is_offer: bool = False

    images: List[str] = Field(default_factory=list)

    @field_validator("name", "category")
    @classmethod
    def validate_required_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @model_validator(mode="after")
    def validate_product_type_data(self):

        if self.product_type == "contact_lens":
            self.specifications = (
                validate_contact_lens_specifications(
                    self.specifications
                )
            )

        if self.product_type == "accessory":
            if self.accessory_category_id is None:
                raise ValueError(
                    "Accessory category is required"
                )

        if self.product_type != "accessory":
            if self.accessory_category_id is not None:
                raise ValueError(
                    "Only accessories can have an accessory category"
                )

        return self
