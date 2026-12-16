
from typing import Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class AccessoryCategoryCreate(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=100,
    )

    slug: Optional[str] = Field(
        default=None,
        max_length=120,
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Category name cannot be empty")

        return value

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value):
        if value is None:
            return value

        value = value.strip().lower()

        if not value:
            raise ValueError("Category slug cannot be empty")

        return value


class AccessoryCategoryUpdate(BaseModel):

    name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    slug: Optional[str] = Field(
        default=None,
        max_length=120,
    )

    is_active: Optional[bool] = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("Category name cannot be empty")

        return value

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value):
        if value is None:
            return value

        value = value.strip().lower()

        if not value:
            raise ValueError("Category slug cannot be empty")

        return value


class AccessoryCategorySchema(BaseModel):

    id: int
    name: str
    slug: str
    is_active: bool

    model_config = ConfigDict(
        from_attributes=True
    )
