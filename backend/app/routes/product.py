import json
import os
import uuid
from typing import List, Optional, Dict, Any

from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException,
)
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.product import Product
from app.models.product_image import ProductImage
from app.schemas.product import ProductSchema
from app.utils.security import get_current_admin
from app.utils.supabase_client import supabase

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
ADMIN_SECRET_PATH = os.getenv("ADMIN_SECRET_PATH")

if not SUPABASE_URL:
    raise ValueError("SUPABASE_URL is not set")

if not ADMIN_SECRET_PATH:
    raise ValueError("ADMIN_SECRET_PATH is not set")

router = APIRouter()

BUCKET_NAME = "product-images"
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
MAX_IMAGE_SIZE = 5 * 1024 * 1024


# =====================================================
# DATABASE SESSION
# =====================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =====================================================
# HELPERS
# =====================================================

def parse_json_field(value: Optional[str], default: Any):
    """Parse JSON values received through multipart form data."""
    if not value:
        return default

    try:
        return json.loads(value)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid JSON format in product field"
        )


def validate_product_data(
    price: float,
    original_price: Optional[float],
    stock: int,
):
    if price < 0:
        raise HTTPException(400, "Price cannot be negative")

    if original_price is not None and original_price < 0:
        raise HTTPException(400, "Original price cannot be negative")

    if stock < 0:
        raise HTTPException(400, "Stock cannot be negative")


async def upload_product_images(
    images: List[UploadFile],
    product_id: int,
    db: Session,
):
    """Upload product images to Supabase Storage."""

    uploaded_files = []

    for image in images:
        if not image.filename:
            raise HTTPException(400, "Invalid image filename")

        file_ext = image.filename.rsplit(".", 1)[-1].lower()

        if file_ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                400,
                "Only JPG, JPEG, PNG and WEBP images are allowed"
            )

        file_bytes = await image.read()

        if not file_bytes:
            raise HTTPException(400, "Empty image file")

        if len(file_bytes) > MAX_IMAGE_SIZE:
            raise HTTPException(
                400,
                "Each image must be smaller than 5 MB"
            )

        content_types = {
            "jpg": "image/jpeg",
            "jpeg": "image/jpeg",
            "png": "image/png",
            "webp": "image/webp",
        }

        filename = f"{uuid.uuid4().hex}.{file_ext}"

        try:
            supabase.storage.from_(BUCKET_NAME).upload(
                filename,
                file_bytes,
                {"content-type": content_types[file_ext]}
            )
        except Exception as exc:
            raise HTTPException(
                500,
                f"Image upload failed: {str(exc)}"
            )

        image_url = (
            f"{SUPABASE_URL}/storage/v1/object/public/"
            f"{BUCKET_NAME}/{filename}"
        )

        db.add(
            ProductImage(
                product_id=product_id,
                image_url=image_url
            )
        )

        uploaded_files.append(filename)

    return uploaded_files


def remove_storage_image(image_url: str):
    """Remove an image from the Supabase Storage bucket."""

    filename = image_url.split("/")[-1].split("?")[0]

    if filename:
        try:
            supabase.storage.from_(BUCKET_NAME).remove([filename])
        except Exception as exc:
            raise HTTPException(
                500,
                f"Storage image deletion failed: {str(exc)}"
            )


# =====================================================
# ADD EYEWEAR PRODUCT
# =====================================================

@router.post(f"/{ADMIN_SECRET_PATH}/add-product")
async def add_product(
    name: str = Form(...),
    description: Optional[str] = Form(None),
    brand: Optional[str] = Form(None),
    category: str = Form(...),
    gender: Optional[str] = Form(None),

    price: float = Form(...),
    original_price: Optional[float] = Form(None),

    frame_type: Optional[str] = Form(None),
    frame_shape: Optional[str] = Form(None),
    frame_material: Optional[str] = Form(None),

    lens_type: Optional[str] = Form(None),
    lens_features: str = Form("[]"),

    frame_colors: str = Form("[]"),
    sizes: str = Form("[]"),
    specifications: str = Form("{}"),

    stock: int = Form(0),
    is_featured: bool = Form(False),
    is_active: bool = Form(True),

    images: List[UploadFile] = File(...),

    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    validate_product_data(price, original_price, stock)

    parsed_lens_features = parse_json_field(lens_features, [])
    parsed_frame_colors = parse_json_field(frame_colors, [])
    parsed_sizes = parse_json_field(sizes, [])
    parsed_specifications = parse_json_field(specifications, {})

    if not isinstance(parsed_lens_features, list):
        raise HTTPException(400, "lens_features must be a JSON list")

    if not isinstance(parsed_frame_colors, list):
        raise HTTPException(400, "frame_colors must be a JSON list")

    if not isinstance(parsed_sizes, list):
        raise HTTPException(400, "sizes must be a JSON list")

    if not isinstance(parsed_specifications, dict):
        raise HTTPException(400, "specifications must be a JSON object")

    if not images:
        raise HTTPException(400, "At least one product image is required")

    product = Product(
        name=name,
        description=description,
        brand=brand,
        category=category,
        gender=gender,

        price=price,
        original_price=original_price,

        frame_type=frame_type,
        frame_shape=frame_shape,
        frame_material=frame_material,

        lens_type=lens_type,
        lens_features=parsed_lens_features,

        frame_colors=parsed_frame_colors,
        sizes=parsed_sizes,
        specifications=parsed_specifications,

        stock=stock,
        is_featured=is_featured,
        is_active=is_active,
    )

    try:
        db.add(product)
        db.flush()

        await upload_product_images(images, product.id, db)

        db.commit()
        db.refresh(product)

        return {
            "message": "Eyewear product created successfully",
            "product_id": product.id
        }

    except Exception:
        db.rollback()
        raise


# =====================================================
# GET ALL PRODUCTS
# =====================================================

@router.get("/products", response_model=List[ProductSchema])
def get_products(db: Session = Depends(get_db)):

    products = (
        db.query(Product)
        .order_by(Product.id.desc())
        .all()
    )

    return products


# =====================================================
# GET SINGLE PRODUCT
# =====================================================

@router.get("/products/{id}", response_model=ProductSchema)
def get_product_by_id(
    id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == id)
        .first()
    )

    if not product:
        raise HTTPException(404, "Product not found")

    return product


# =====================================================
# UPDATE EYEWEAR PRODUCT
# =====================================================

@router.put(f"/{ADMIN_SECRET_PATH}/update-product/{{id}}")
async def update_product(
    id: int,

    name: str = Form(...),
    description: Optional[str] = Form(None),
    brand: Optional[str] = Form(None),
    category: str = Form(...),
    gender: Optional[str] = Form(None),

    price: float = Form(...),
    original_price: Optional[float] = Form(None),

    frame_type: Optional[str] = Form(None),
    frame_shape: Optional[str] = Form(None),
    frame_material: Optional[str] = Form(None),

    lens_type: Optional[str] = Form(None),
    lens_features: str = Form("[]"),

    frame_colors: str = Form("[]"),
    sizes: str = Form("[]"),
    specifications: str = Form("{}"),

    stock: int = Form(0),
    is_featured: bool = Form(False),
    is_active: bool = Form(True),

    images: Optional[List[UploadFile]] = File(None),

    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    product = db.query(Product).filter(Product.id == id).first()

    if not product:
        raise HTTPException(404, "Product not found")

    validate_product_data(price, original_price, stock)

    parsed_lens_features = parse_json_field(lens_features, [])
    parsed_frame_colors = parse_json_field(frame_colors, [])
    parsed_sizes = parse_json_field(sizes, [])
    parsed_specifications = parse_json_field(specifications, {})

    if not all(isinstance(v, list) for v in [
        parsed_lens_features,
        parsed_frame_colors,
        parsed_sizes
    ]):
        raise HTTPException(400, "Lens features, colors and sizes must be lists")

    if not isinstance(parsed_specifications, dict):
        raise HTTPException(400, "Specifications must be a JSON object")

    product.name = name
    product.description = description
    product.brand = brand
    product.category = category
    product.gender = gender

    product.price = price
    product.original_price = original_price

    product.frame_type = frame_type
    product.frame_shape = frame_shape
    product.frame_material = frame_material

    product.lens_type = lens_type
    product.lens_features = parsed_lens_features

    product.frame_colors = parsed_frame_colors
    product.sizes = parsed_sizes
    product.specifications = parsed_specifications

    product.stock = stock
    product.is_featured = is_featured
    product.is_active = is_active

    try:
        if images:
            await upload_product_images(images, product.id, db)

        db.commit()
        db.refresh(product)

        return {
            "message": "Eyewear product updated successfully",
            "product_id": product.id
        }

    except Exception:
        db.rollback()
        raise


# =====================================================
# DELETE SINGLE PRODUCT IMAGE
# =====================================================

@router.delete(
    f"/{ADMIN_SECRET_PATH}/delete-product-image/{{image_id}}"
)
def delete_product_image(
    image_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    image = (
        db.query(ProductImage)
        .filter(ProductImage.id == image_id)
        .first()
    )

    if not image:
        raise HTTPException(404, "Image not found")

    remove_storage_image(image.image_url)

    db.delete(image)
    db.commit()

    return {"message": "Product image deleted successfully"}


# =====================================================
# DELETE PRODUCT
# =====================================================

@router.delete(f"/{ADMIN_SECRET_PATH}/delete-product/{{id}}")
def delete_product(
    id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    product = db.query(Product).filter(Product.id == id).first()

    if not product:
        raise HTTPException(404, "Product not found")

    for image in product.images:
        remove_storage_image(image.image_url)

    db.delete(product)
    db.commit()

    return {"message": "Product deleted successfully"}
