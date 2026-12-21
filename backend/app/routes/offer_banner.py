import os
import uuid
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.offer_banner import OfferBanner
from app.models.product import Product
from app.schemas.product import ProductSchema
from app.schemas.offer_banner import OfferBannerSchema, OfferBannerUpdate
from app.utils.security import get_current_admin
from app.utils.supabase_client import supabase

load_dotenv()

ADMIN_SECRET_PATH = os.getenv("ADMIN_SECRET_PATH")
SUPABASE_URL = os.getenv("SUPABASE_URL")
if not ADMIN_SECRET_PATH:
    raise ValueError("ADMIN_SECRET_PATH is not set in environment variables")
if not SUPABASE_URL:
    raise ValueError("SUPABASE_URL is not set in environment variables")

router = APIRouter(tags=["Offer Banners"])

BUCKET_NAME = "product-images"
OFFER_FOLDER = "offers"
MAX_BANNER_SIZE = 5 * 1024 * 1024
ALLOWED_TYPES = {
    ".jpg": ("image/jpeg", lambda data: data.startswith(bytes.fromhex("FFD8FF"))),
    ".jpeg": ("image/jpeg", lambda data: data.startswith(bytes.fromhex("FFD8FF"))),
    ".png": ("image/png", lambda data: data.startswith(bytes.fromhex("89504E470D0A1A0A"))),
    ".webp": ("image/webp", lambda data: len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"),
}


VALID_OFFER_CATEGORIES = {"eyeglasses", "sunglasses", "contact_lenses", "accessories"}

def validate_offer_rules(minimum: int, maximum: int, categories: str) -> None:
    if not 0 <= minimum <= 100 or not 0 <= maximum <= 100 or minimum > maximum:
        raise HTTPException(status_code=400, detail="Discount range must be between 0 and 100, and minimum cannot exceed maximum.")
    selected = {part.strip().lower() for part in (categories or "").split(",") if part.strip()}
    if "all" in selected:
        selected = VALID_OFFER_CATEGORIES
    if not selected or not selected.issubset(VALID_OFFER_CATEGORIES):
        raise HTTPException(status_code=400, detail="Select at least one valid offer category.")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def upload_banner(image: UploadFile) -> tuple[str, str]:
    if not image.filename:
        raise HTTPException(status_code=400, detail="Please select a banner image.")

    extension = Path(image.filename).suffix.lower()
    if extension not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, JPEG, PNG and WEBP banner images are allowed.")

    content_type, signature_check = ALLOWED_TYPES[extension]
    file_bytes = await image.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="The selected banner image is empty.")
    if len(file_bytes) > MAX_BANNER_SIZE:
        raise HTTPException(status_code=400, detail="Banner image must be 5 MB or smaller.")
    if not signature_check(file_bytes):
        raise HTTPException(status_code=400, detail="The image content does not match its file type.")

    storage_path = f"{OFFER_FOLDER}/{uuid.uuid4().hex}{extension}"
    try:
        supabase.storage.from_(BUCKET_NAME).upload(
            storage_path,
            file_bytes,
            {"content-type": content_type, "upsert": "false"},
        )
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Banner upload failed. Check that the product-images bucket is public and available.",
        )

    image_url = (
        f"{SUPABASE_URL}/storage/v1/object/public/"
        f"{BUCKET_NAME}/{storage_path}"
    )
    return image_url, storage_path


def remove_banner_file(storage_path: str) -> None:
    try:
        supabase.storage.from_(BUCKET_NAME).remove([storage_path])
    except Exception:
        # Keep database operations successful; orphaned storage files can be cleaned up later.
        pass


@router.get("/offer-banners", response_model=list[OfferBannerSchema])
def get_active_offer_banners(db: Session = Depends(get_db)):
    return (
        db.query(OfferBanner)
        .filter(OfferBanner.is_active.is_(True))
        .order_by(OfferBanner.sort_order.asc(), OfferBanner.id.asc())
        .all()
    )


@router.get(
    f"/{ADMIN_SECRET_PATH}/offer-banners",
    response_model=list[OfferBannerSchema],
)
def get_all_offer_banners(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    return db.query(OfferBanner).order_by(
        OfferBanner.sort_order.asc(), OfferBanner.id.asc()
    ).all()


@router.post(
    f"/{ADMIN_SECRET_PATH}/offer-banners",
    response_model=OfferBannerSchema,
    status_code=201,
)
async def create_offer_banner(
    image: UploadFile = File(...),
    is_active: bool = Form(True),
    sort_order: int = Form(0),
    discount_percent: int = Form(0),
    max_discount_percent: int = Form(100),
    applies_to: str = Form("all"),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    if sort_order < 0 or sort_order > 1000:
        raise HTTPException(status_code=400, detail="Invalid banner display order.")
    validate_offer_rules(discount_percent, max_discount_percent, applies_to)

    try:
        # Serialize concurrent create requests so the four-banner limit is enforced server-side.
        db.execute(text("SELECT pg_advisory_xact_lock(72419031)"))
        current_count = db.query(OfferBanner).count()
        if current_count >= 4:
            db.rollback()
            raise HTTPException(status_code=409, detail="You can add a maximum of 4 offer banners. Delete one before adding another.")

        image_url, storage_path = await upload_banner(image)
        banner = OfferBanner(
            image_url=image_url,
            storage_path=storage_path,
            is_active=is_active,
            sort_order=sort_order,
            discount_percent=discount_percent,
            max_discount_percent=max_discount_percent,
            applies_to=applies_to,
        )
        db.add(banner)
        db.commit()
        db.refresh(banner)
        return banner
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        if "storage_path" in locals():
            remove_banner_file(storage_path)
        raise


@router.put(
    f"/{ADMIN_SECRET_PATH}/offer-banners/{{banner_id}}",
    response_model=OfferBannerSchema,
)
async def update_offer_banner(
    banner_id: int,
    image: Optional[UploadFile] = File(None),
    is_active: Optional[bool] = Form(None),
    sort_order: Optional[int] = Form(None),
    discount_percent: Optional[int] = Form(None),
    max_discount_percent: Optional[int] = Form(None),
    applies_to: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    banner = db.query(OfferBanner).filter(OfferBanner.id == banner_id).first()
    if banner is None:
        raise HTTPException(status_code=404, detail="Offer banner not found.")
    if all(value is None for value in (is_active, sort_order, discount_percent, max_discount_percent, applies_to, image)):
        raise HTTPException(status_code=400, detail="Provide an image or a banner setting to update.")
    if sort_order is not None and (sort_order < 0 or sort_order > 1000):
        raise HTTPException(status_code=400, detail="Invalid banner display order.")

    minimum = banner.discount_percent if discount_percent is None else discount_percent
    maximum = banner.max_discount_percent if max_discount_percent is None else max_discount_percent
    categories = banner.applies_to if applies_to is None else applies_to
    validate_offer_rules(minimum, maximum, categories)

    old_storage_path = banner.storage_path
    new_storage_path = None
    try:
        if image is not None and image.filename:
            new_image_url, new_storage_path = await upload_banner(image)
            banner.image_url = new_image_url
            banner.storage_path = new_storage_path
        if is_active is not None:
            banner.is_active = is_active
        if sort_order is not None:
            banner.sort_order = sort_order
        if discount_percent is not None:
            banner.discount_percent = discount_percent
        if max_discount_percent is not None:
            banner.max_discount_percent = max_discount_percent
        if applies_to is not None:
            banner.applies_to = applies_to

        db.commit()
        db.refresh(banner)
        if new_storage_path:
            remove_banner_file(old_storage_path)
        return banner
    except Exception:
        db.rollback()
        if new_storage_path:
            remove_banner_file(new_storage_path)
        raise


@router.delete(
    f"/{ADMIN_SECRET_PATH}/offer-banners/{{banner_id}}",
    status_code=200,
)
def delete_offer_banner(
    banner_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    banner = db.query(OfferBanner).filter(OfferBanner.id == banner_id).first()
    if banner is None:
        raise HTTPException(status_code=404, detail="Offer banner not found.")

    storage_path = banner.storage_path
    db.delete(banner)
    db.commit()
    remove_banner_file(storage_path)
    return {"message": "Offer banner deleted successfully."}


@router.get("/offer-products", response_model=list[ProductSchema])
def get_matching_offer_products(
    offer_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    banner_query = db.query(OfferBanner).filter(OfferBanner.is_active.is_(True))
    if offer_id is not None:
        banner_query = banner_query.filter(OfferBanner.id == offer_id)
    banners = banner_query.all()
    if not banners:
        return []
    products = db.query(Product).filter(Product.is_active.is_(True), Product.is_offer.is_(True)).all()
    matched = []
    for product in products:
        original = float(product.original_price or 0)
        price = float(product.price or 0)
        if original <= 0 or original <= price:
            continue
        discount = round(((original - price) / original) * 100)
        category = (product.category or "").strip().lower()
        product_type = (product.product_type or "eyewear").lower()
        keys = set()
        if product_type == "contact_lens":
            keys.add("contact_lenses")
        elif product_type == "accessory":
            keys.add("accessories")
        else:
            if "sun" in category:
                keys.add("sunglasses")
            if "eye" in category or not keys:
                keys.add("eyeglasses")
        for banner in banners:
            selected = {part.strip().lower() for part in (banner.applies_to or "all").split(",") if part.strip()}
            if "all" in selected:
                selected = VALID_OFFER_CATEGORIES
            if keys.intersection(selected) and banner.discount_percent <= discount <= banner.max_discount_percent:
                matched.append(product)
                break
    return matched
