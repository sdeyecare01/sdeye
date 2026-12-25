from decimal import Decimal, InvalidOperation
from typing import Any, Dict, List, Literal, Optional
from urllib.parse import urlparse

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


ProductType = Literal["eyewear", "contact_lens", "accessory"]


# =====================================================
# COMMON VALIDATION HELPERS
# =====================================================


def normalize_power(value: Any) -> str:
    """Normalize prescription powers without losing decimal precision."""
    try:
        power = Decimal(str(value).strip())
        if not power.is_finite():
            raise ValueError("Power must be a finite number")
        return format(power, "f")
    except (InvalidOperation, TypeError, AttributeError):
        raise ValueError("Invalid lens power")


# =====================================================
# CONTACT LENS VARIANTS (EXISTING BEHAVIOUR PRESERVED)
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
            raise ValueError("Power lenses must have a non-zero prescription")
        return normalized


class PowerLensSpecifications(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lens_type: Literal["power"]
    variants: List[PowerLensVariant] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def validate_unique_variants(self):
        powers = [Decimal(item.power) for item in self.variants]
        if len(powers) != len(set(powers)):
            raise ValueError("Duplicate power lens variants are not allowed")
        return self


class ColourLensVariant(BaseModel):
    model_config = ConfigDict(extra="forbid")

    colour: str = Field(min_length=1, max_length=100)
    power_type: Literal["plano", "powered"]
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
            raise ValueError("Plano colour lenses must have 0.00 power")
        if self.power_type == "powered" and power_value == 0:
            raise ValueError("Powered colour lenses must have a non-zero power")
        return self


class ColourLensSpecifications(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lens_type: Literal["colour"]
    variants: List[ColourLensVariant] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def validate_unique_variants(self):
        combinations = [
            (item.colour.casefold(), item.power_type, Decimal(item.power))
            for item in self.variants
        ]
        if len(combinations) != len(set(combinations)):
            raise ValueError(
                "Duplicate colour and power combinations are not allowed"
            )
        return self


def validate_contact_lens_specifications(
    specifications: Dict[str, Any],
) -> Dict[str, Any]:
    """Validate power and colour contact-lens specifications."""
    if not isinstance(specifications, dict):
        raise ValueError("Contact lens specifications must be a JSON object")

    lens_type = specifications.get("lens_type")
    if lens_type == "power":
        validated = PowerLensSpecifications.model_validate(specifications)
    elif lens_type == "colour":
        validated = ColourLensSpecifications.model_validate(specifications)
    else:
        raise ValueError("Contact lens lens_type must be 'power' or 'colour'")
    return validated.model_dump()


# =====================================================
# EYEWEAR COLOUR / ACCESSORY PACK-SIZE VARIANTS (NEW)
# =====================================================


class ProductVariant(BaseModel):
    """A sellable eyewear-colour or accessory-pack-size option."""
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=100)
    color_code: Optional[str] = Field(default=None, max_length=20)
    price: float = Field(ge=0, allow_inf_nan=False)
    original_price: Optional[float] = Field(
        default=None, ge=0, allow_inf_nan=False
    )
    stock: int = Field(ge=0)
    images: List[str] = Field(default_factory=list, max_length=10)

    @field_validator("id", "name")
    @classmethod
    def validate_non_empty_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Variant ID and name cannot be empty")
        return value

    @field_validator("color_code")
    @classmethod
    def validate_color_code(cls, value):
        if value is None:
            return value
        value = value.strip()
        if value and not (
            value.startswith("#") and len(value) in (4, 7)
        ):
            raise ValueError("color_code must be a valid 3- or 6-digit hex colour")
        return value or None

    @model_validator(mode="after")
    def validate_variant_pricing(self):
        if (
            self.original_price is not None
            and self.original_price < self.price
        ):
            raise ValueError("Variant original_price cannot be lower than price")
        return self

    @field_validator("images")
    @classmethod
    def validate_image_urls(cls, values):
        cleaned = []
        for value in values:
            if not isinstance(value, str) or not value.strip():
                raise ValueError("Variant image URLs must be non-empty strings")
            value = value.strip()
            parsed = urlparse(value)
            if parsed.scheme not in ("http", "https") or not parsed.netloc:
                raise ValueError("Variant images must use valid HTTP or HTTPS URLs")
            cleaned.append(value)
        return cleaned


class ProductVariantSpecifications(BaseModel):
    """Variant data is additive; unrelated legacy specification keys survive."""
    model_config = ConfigDict(extra="allow")

    variant_type: Literal["colour", "pack_size"]
    variants: List[ProductVariant] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def validate_unique_variants(self):
        ids = [item.id.casefold() for item in self.variants]
        names = [item.name.casefold() for item in self.variants]
        if len(ids) != len(set(ids)):
            raise ValueError("Variant IDs must be unique")
        if len(names) != len(set(names)):
            raise ValueError("Variant names must be unique")
        return self


def validate_product_variant_specifications(
    product_type: str,
    specifications: Dict[str, Any],
) -> Dict[str, Any]:
    """Validate new variants while allowing old products with no variant_type."""
    if not isinstance(specifications, dict):
        raise ValueError("Product specifications must be a JSON object")

    # Existing eyewear/accessory products have arbitrary technical specs and
    # remain valid when they do not opt into the new variant format.
    if "variant_type" not in specifications:
        return specifications

    expected_type = {
        "eyewear": "colour",
        "accessory": "pack_size",
    }.get(product_type)
    if expected_type is None:
        raise ValueError("Only eyewear and accessories support these product variants")

    validated = ProductVariantSpecifications.model_validate(specifications)
    if validated.variant_type != expected_type:
        if product_type == "eyewear":
            raise ValueError("Eyewear variants must use variant_type 'colour'")
        raise ValueError("Accessory variants must use variant_type 'pack_size'")

    # Preserve additional legacy specification keys alongside variant data.
    return validated.model_dump()


# =====================================================
# PRODUCT IMAGE / RESPONSE SCHEMAS
# =====================================================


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
    product_type: ProductType = "eyewear"
    accessory_category_id: Optional[int] = None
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
    is_offer: bool = False
    rating: float = 0
    review_count: int = 0
    images: List[ProductImageSchema] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)


# =====================================================
# PRODUCT CREATE / SHARED PAYLOAD VALIDATION
# =====================================================


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    brand: Optional[str] = None
    category: str = Field(min_length=1, max_length=100)
    gender: Optional[str] = None
    product_type: ProductType = "eyewear"
    accessory_category_id: Optional[int] = None
    price: float = Field(ge=0, allow_inf_nan=False)
    original_price: Optional[float] = Field(
        default=None, ge=0, allow_inf_nan=False
    )
    frame_type: Optional[str] = None
    frame_shape: Optional[str] = None
    frame_material: Optional[str] = None
    lens_type: Optional[str] = None
    lens_features: List[str] = Field(default_factory=list)
    frame_colors: List[str] = Field(default_factory=list)
    sizes: List[str] = Field(default_factory=list)
    specifications: Dict[str, Any] = Field(default_factory=dict)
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
            self.specifications = validate_contact_lens_specifications(
                self.specifications
            )

        elif self.product_type in ("eyewear", "accessory"):
            self.specifications = validate_product_variant_specifications(
                self.product_type, self.specifications
            )

            variant_type = self.specifications.get("variant_type")
            if self.product_type == "eyewear" and variant_type == "colour":
                variant_colours = [
                    item["name"] for item in self.specifications["variants"]
                ]
                if self.frame_colors and {
                    value.casefold() for value in self.frame_colors
                } != {value.casefold() for value in variant_colours}:
                    raise ValueError(
                        "frame_colors must match the configured eyewear colour variants"
                    )
                self.frame_colors = variant_colours

        if self.product_type == "accessory":
            if self.accessory_category_id is None:
                raise ValueError("Accessory category is required")
        elif self.accessory_category_id is not None:
            raise ValueError("Only accessories can have an accessory category")

        return self
