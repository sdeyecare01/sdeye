import os
import re
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.accessory_category import AccessoryCategory
from app.models.product import Product
from app.schemas.accessory_category import (
    AccessoryCategoryCreate,
    AccessoryCategorySchema,
    AccessoryCategoryUpdate,
)
from app.utils.security import get_current_admin

load_dotenv()

ADMIN_SECRET_PATH = os.getenv("ADMIN_SECRET_PATH")
if not ADMIN_SECRET_PATH:
    raise ValueError("ADMIN_SECRET_PATH is not set in environment variables")

router = APIRouter(tags=["Accessory Categories"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def make_slug(value: str) -> str:
    """Create a URL-friendly slug from a category name."""
    slug = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    if not slug:
        raise HTTPException(
            status_code=400,
            detail="Unable to generate a valid slug. Please provide one.",
        )
    return slug


def ensure_unique_name_and_slug(
    db: Session,
    name: str,
    slug: str,
    exclude_id: Optional[int] = None,
) -> None:
    name_query = db.query(AccessoryCategory).filter(
        func.lower(AccessoryCategory.name) == name.strip().lower()
    )
    slug_query = db.query(AccessoryCategory).filter(
        func.lower(AccessoryCategory.slug) == slug.strip().lower()
    )

    if exclude_id is not None:
        name_query = name_query.filter(AccessoryCategory.id != exclude_id)
        slug_query = slug_query.filter(AccessoryCategory.id != exclude_id)

    if name_query.first():
        raise HTTPException(
            status_code=409,
            detail="An accessory category with this name already exists.",
        )

    if slug_query.first():
        raise HTTPException(
            status_code=409,
            detail="An accessory category with this slug already exists.",
        )


# Public endpoint: only active categories are shown to customers.
@router.get(
    "/accessory-categories",
    response_model=List[AccessoryCategorySchema],
)
def get_active_accessory_categories(db: Session = Depends(get_db)):
    return (
        db.query(AccessoryCategory)
        .filter(AccessoryCategory.is_active.is_(True))
        .order_by(AccessoryCategory.name.asc())
        .all()
    )


# Admin endpoint: includes active and inactive categories.
@router.get(
    f"/{ADMIN_SECRET_PATH}/accessory-categories",
    response_model=List[AccessoryCategorySchema],
)
def get_all_accessory_categories(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    return (
        db.query(AccessoryCategory)
        .order_by(AccessoryCategory.name.asc())
        .all()
    )


@router.post(
    f"/{ADMIN_SECRET_PATH}/accessory-categories",
    response_model=AccessoryCategorySchema,
    status_code=201,
)
def create_accessory_category(
    payload: AccessoryCategoryCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    slug = (payload.slug or make_slug(payload.name)).strip().lower()
    ensure_unique_name_and_slug(db, payload.name, slug)

    category = AccessoryCategory(
        name=payload.name.strip(),
        slug=slug,
        is_active=True,
    )

    try:
        db.add(category)
        db.commit()
        db.refresh(category)
        return category
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Category name or slug already exists.",
        )


@router.put(
    f"/{ADMIN_SECRET_PATH}/accessory-categories/{{category_id}}",
    response_model=AccessoryCategorySchema,
)
def update_accessory_category(
    category_id: int,
    payload: AccessoryCategoryUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    category = (
        db.query(AccessoryCategory)
        .filter(AccessoryCategory.id == category_id)
        .first()
    )
    if category is None:
        raise HTTPException(status_code=404, detail="Accessory category not found.")

    changes = payload.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(
            status_code=400,
            detail="Provide at least one field to update.",
        )

    new_name = changes.get("name", category.name)
    new_slug = changes.get("slug", category.slug)

    if "name" in changes or "slug" in changes:
        ensure_unique_name_and_slug(
            db,
            new_name,
            new_slug,
            exclude_id=category.id,
        )

    # A category with assigned products cannot be deactivated. This prevents
    # existing accessory products from becoming inaccessible through the
    # active-categories customer endpoint.
    if changes.get("is_active") is False and category.is_active is True:
        assigned_products = (
            db.query(Product.id)
            .filter(Product.accessory_category_id == category.id)
            .first()
        )
        if assigned_products:
            raise HTTPException(
                status_code=409,
                detail=(
                    "This category has products assigned to it. "
                    "Move those products to another active category before "
                    "deactivating this category."
                ),
            )

    for field in ("name", "slug", "is_active"):
        if field in changes:
            value = changes[field]
            if field == "name":
                value = value.strip()
            elif field == "slug":
                value = value.strip().lower()
            setattr(category, field, value)

    # Keep the legacy products.category text in sync when the category is renamed.
    if "name" in changes:
        (
            db.query(Product)
            .filter(Product.accessory_category_id == category.id)
            .update(
                {Product.category: category.name},
                synchronize_session=False,
            )
        )

    try:
        db.commit()
        db.refresh(category)
        return category
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Category name or slug already exists.",
        )
