import json
import os
import uuid
from decimal import Decimal
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    UploadFile,
)
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.accessory_category import AccessoryCategory
from app.models.product import Product
from app.models.product_image import ProductImage
from app.schemas.product import ProductCreate, ProductSchema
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
MAX_IMAGE_SIZE = 300 * 1024
VALID_PRODUCT_TYPES = {"eyewear", "contact_lens", "accessory"}


# ---------------------------------------------------------------------
# DATABASE SESSION
# ---------------------------------------------------------------------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------------------------------------------------------------
# REQUEST PARSING AND VALIDATION
# ---------------------------------------------------------------------

def parse_json_field(value: Optional[str], default: Any):
    """Parse JSON values received through multipart/form-data."""
    if value is None or value == "":
        return default

    try:
        return json.loads(value)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid JSON format in product field",
        )


def validate_product_data(
    price: float,
    original_price: Optional[float],
    stock: int,
):
    if price < 0:
        raise HTTPException(status_code=400, detail="Price cannot be negative")

    if original_price is not None and original_price < 0:
        raise HTTPException(
            status_code=400,
            detail="Original price cannot be negative",
        )

    if stock < 0:
        raise HTTPException(status_code=400, detail="Stock cannot be negative")


def validate_product_type(product_type: str) -> str:
    value = (product_type or "eyewear").strip().lower()
    if value not in VALID_PRODUCT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="product_type must be eyewear, contact_lens or accessory",
        )
    return value


def validate_accessory_category(
    db: Session,
    product_type: str,
    accessory_category_id: Optional[int],
) -> Optional[AccessoryCategory]:
    if product_type == "accessory":
        if accessory_category_id is None:
            raise HTTPException(
                status_code=400,
                detail="Select an accessory category for this product",
            )

        category = (
            db.query(AccessoryCategory)
            .filter(
                AccessoryCategory.id == accessory_category_id,
                AccessoryCategory.is_active.is_(True),
            )
            .first()
        )
        if not category:
            raise HTTPException(
                status_code=400,
                detail="Accessory category does not exist or is inactive",
            )
        return category

    if accessory_category_id is not None:
        raise HTTPException(
            status_code=400,
            detail="Only accessory products can have an accessory category",
        )

    return None


def validate_payload(
    *,
    name: str,
    description: Optional[str],
    brand: Optional[str],
    category: str,
    gender: Optional[str],
    product_type: str,
    accessory_category_id: Optional[int],
    price: float,
    original_price: Optional[float],
    frame_type: Optional[str],
    frame_shape: Optional[str],
    frame_material: Optional[str],
    lens_type: Optional[str],
    lens_features: Any,
    frame_colors: Any,
    sizes: Any,
    specifications: Any,
    stock: int,
    is_featured: bool,
    is_active: bool,
    is_offer: bool,
) -> ProductCreate:
    """Run the same Pydantic validation for create and update requests."""
    if not isinstance(lens_features, list):
        raise HTTPException(status_code=400, detail="lens_features must be a JSON list")
    if not isinstance(frame_colors, list):
        raise HTTPException(status_code=400, detail="frame_colors must be a JSON list")
    if not isinstance(sizes, list):
        raise HTTPException(status_code=400, detail="sizes must be a JSON list")
    if not isinstance(specifications, dict):
        raise HTTPException(
            status_code=400,
            detail="specifications must be a JSON object",
        )

    try:
        return ProductCreate.model_validate(
            {
                "name": name,
                "description": description,
                "brand": brand,
                "category": category,
                "gender": gender,
                "product_type": product_type,
                "accessory_category_id": accessory_category_id,
                "price": price,
                "original_price": original_price,
                "frame_type": frame_type,
                "frame_shape": frame_shape,
                "frame_material": frame_material,
                "lens_type": lens_type,
                "lens_features": lens_features,
                "frame_colors": frame_colors,
                "sizes": sizes,
                "specifications": specifications,
                "stock": stock,
                "is_featured": is_featured,
                "is_active": is_active,
                "is_offer": is_offer,
            }
        )
    except ValidationError as exc:
        errors = [
            {
                "field": ".".join(str(part) for part in error["loc"]),
                "message": error["msg"],
            }
            for error in exc.errors()
        ]
        raise HTTPException(status_code=422, detail=errors)


def get_contact_lens_summary(specifications: Dict[str, Any]):
    """Keep legacy product price/stock columns meaningful for contact lenses."""
    variants = specifications.get("variants", [])
    if not variants:
        raise HTTPException(
            status_code=422,
            detail="At least one contact lens variant is required",
        )
    prices = [Decimal(str(item["price"])) for item in variants]
    total_stock = sum(int(item["stock"]) for item in variants)
    return float(min(prices)), total_stock


def apply_product_variant_summary(data: Dict[str, Any]) -> Dict[str, Any]:
    """Mirror variant totals into legacy columns for existing catalogue views.

    Variant prices and stocks remain authoritative in specifications. Products
    without the new variant_type key are left completely unchanged.
    """
    specifications = data.get("specifications") or {}
    variant_type = specifications.get("variant_type")
    if variant_type not in {"colour", "pack_size"}:
        return data

    variants = specifications.get("variants") or []
    if not variants:
        raise HTTPException(
            status_code=422,
            detail="At least one product variant is required",
        )

    data["price"] = float(min(Decimal(str(item["price"])) for item in variants))
    data["stock"] = sum(int(item["stock"]) for item in variants)

    original_prices = [
        Decimal(str(item["original_price"]))
        for item in variants
        if item.get("original_price") is not None
    ]
    data["original_price"] = (
        float(min(original_prices)) if original_prices else None
    )
    return data


# ---------------------------------------------------------------------
# SUPABASE STORAGE HELPERS
# ---------------------------------------------------------------------

async def upload_product_images(
    images: List[UploadFile],
    product_id: int,
    db: Session,
) -> List[str]:
    uploaded_files: List[str] = []

    try:
        for image in images:
            if not image.filename:
                raise HTTPException(status_code=400, detail="Invalid image filename")

            file_ext = image.filename.rsplit(".", 1)[-1].lower()
            if file_ext not in ALLOWED_EXTENSIONS:
                raise HTTPException(
                    status_code=400,
                    detail="Only JPG, JPEG, PNG and WEBP images are allowed",
                )

            file_bytes = await image.read()
            if not file_bytes:
                raise HTTPException(status_code=400, detail="Empty image file")

            if len(file_bytes) > MAX_IMAGE_SIZE:
                raise HTTPException(
                    status_code=400,
                    detail="Each uploaded image must be 300 KB or smaller. Please select an image under 1 MB so the frontend can compress it before upload.",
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
                    {"content-type": content_types[file_ext]},
                )
            except Exception:
                raise HTTPException(
                    status_code=500,
                    detail="Image upload failed. Check Supabase Storage configuration.",
                )

            image_url = (
                f"{SUPABASE_URL}/storage/v1/object/public/"
                f"{BUCKET_NAME}/{filename}"
            )
            db.add(ProductImage(product_id=product_id, image_url=image_url))
            uploaded_files.append(filename)

        return uploaded_files
    except Exception:
        cleanup_uploaded_files(uploaded_files)
        raise


async def upload_variant_images(
    variant_images: List[UploadFile],
    variant_image_map: List[Dict[str, Any]],
) -> tuple[Dict[str, List[str]], List[str]]:
    """Upload variant images and return public URLs grouped by variant ID.

    These files are stored in the existing product-images bucket. Their URLs
    live in specifications.variants[].images; the general product gallery
    remains in product_images as before.
    """
    if not variant_images:
        if variant_image_map:
            raise HTTPException(status_code=400, detail="Variant image map was supplied without variant image files")
        return {}, []

    if not variant_image_map:
        raise HTTPException(status_code=400, detail="Variant image mapping is required")

    mapping: Dict[str, List[int]] = {}
    used_indices = set()
    for item in variant_image_map:
        variant_id = str(item.get("variant_id", "")).strip()
        indices = item.get("file_indices", [])
        if not variant_id or not isinstance(indices, list) or not indices:
            raise HTTPException(status_code=400, detail="Each variant image mapping needs a variant ID and at least one file index")
        if variant_id in mapping:
            raise HTTPException(status_code=400, detail="Duplicate variant image mapping")
        clean_indices = []
        for index in indices:
            if not isinstance(index, int) or index < 0 or index >= len(variant_images) or index in used_indices:
                raise HTTPException(status_code=400, detail="Invalid or duplicate variant image file index")
            used_indices.add(index)
            clean_indices.append(index)
        mapping[variant_id] = clean_indices

    if used_indices != set(range(len(variant_images))):
        raise HTTPException(status_code=400, detail="Every uploaded variant image must be assigned to exactly one variant")

    content_types = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
    uploaded_files: List[str] = []
    urls_by_variant: Dict[str, List[str]] = {}
    try:
        for variant_id, indices in mapping.items():
            urls_by_variant[variant_id] = []
            for index in indices:
                image = variant_images[index]
                if not image.filename:
                    raise HTTPException(status_code=400, detail="Invalid variant image filename")
                extension = image.filename.rsplit(".", 1)[-1].lower()
                if extension not in ALLOWED_EXTENSIONS:
                    raise HTTPException(status_code=400, detail="Only JPG, JPEG, PNG and WEBP variant images are allowed")
                file_bytes = await image.read()
                if not file_bytes:
                    raise HTTPException(status_code=400, detail="Empty variant image file")
                if len(file_bytes) > MAX_IMAGE_SIZE:
                    raise HTTPException(status_code=400, detail="Each variant image must be 300 KB or smaller")
                filename = f"variant-{uuid.uuid4().hex}.{extension}"
                try:
                    supabase.storage.from_(BUCKET_NAME).upload(filename, file_bytes, {"content-type": content_types[extension]})
                except Exception:
                    raise HTTPException(status_code=500, detail="Variant image upload failed. Check Supabase Storage configuration.")
                uploaded_files.append(filename)
                urls_by_variant[variant_id].append(f"{SUPABASE_URL}/storage/v1/object/public/{BUCKET_NAME}/{filename}")
        return urls_by_variant, uploaded_files
    except Exception:
        cleanup_uploaded_files(uploaded_files)
        raise


def remove_storage_image(image_url: str):
    filename = image_url.split("/")[-1].split("?")[0]
    if not filename:
        return

    try:
        supabase.storage.from_(BUCKET_NAME).remove([filename])
    except Exception:
        # Do not delete the database row if the storage operation failed.
        raise HTTPException(
            status_code=500,
            detail="Storage image deletion failed. Please retry.",
        )


def cleanup_uploaded_files(filenames: List[str]):
    if not filenames:
        return
    try:
        supabase.storage.from_(BUCKET_NAME).remove(filenames)
    except Exception:
        # A failed cleanup should not hide the original database error.
        pass


# ---------------------------------------------------------------------
# CREATE PRODUCT (EYEWEAR / CONTACT LENS / ACCESSORY)
# ---------------------------------------------------------------------

@router.post(f"/{ADMIN_SECRET_PATH}/add-product")
async def add_product(
    name: str = Form(...),
    description: Optional[str] = Form(None),
    brand: Optional[str] = Form(None),
    category: str = Form(...),
    gender: Optional[str] = Form(None),
    product_type: str = Form("eyewear"),
    accessory_category_id: Optional[int] = Form(None),
    price: float = Form(...),
    original_price: Optional[float] = Form(None),
    frame_type: Optional[str] = Form(None),
    frame_shape: Optional[str] = Form(None),
    frame_material: Optional[str] = Form(None),
    lens_type: Optional[str] = Form(None),
    lens_features: str = Form("[]"),
    frame_colors: str = Form("[]"),
    sizes: str = Form("[]"),
    specifications: Optional[str] = Form(None),
    stock: int = Form(0),
    is_featured: bool = Form(False),
    is_active: bool = Form(True),
    is_offer: bool = Form(False),
    images: List[UploadFile] = File(...),
    variant_images: Optional[List[UploadFile]] = File(None),
    variant_image_map: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    product_type = validate_product_type(product_type)
    accessory_category = validate_accessory_category(
        db, product_type, accessory_category_id
    )

    parsed_lens_features = parse_json_field(lens_features, [])
    parsed_frame_colors = parse_json_field(frame_colors, [])
    parsed_sizes = parse_json_field(sizes, [])
    parsed_specifications = parse_json_field(specifications, {})
    parsed_variant_image_map = parse_json_field(variant_image_map, [])
    if not isinstance(parsed_variant_image_map, list):
        raise HTTPException(status_code=400, detail="variant_image_map must be a JSON list")
    if variant_images and not parsed_variant_image_map:
        raise HTTPException(status_code=400, detail="variant_image_map is required when variant images are uploaded")

    # Reject mappings to unknown variant IDs before uploading anything.
    if parsed_variant_image_map:
        variant_ids = {str(item.get("id")) for item in parsed_specifications.get("variants", []) if isinstance(item, dict)}
        mapped_ids = {str(item.get("variant_id", "")).strip() for item in parsed_variant_image_map if isinstance(item, dict)}
        if mapped_ids != variant_ids:
            raise HTTPException(status_code=400, detail="Every configured variant must have exactly one image mapping")
    elif parsed_specifications.get("variant_type") in ("colour", "pack_size"):
        raise HTTPException(status_code=400, detail="Upload at least one image for every product variant")

    validated = validate_payload(
        name=name,
        description=description,
        brand=brand,
        category=accessory_category.name if accessory_category else category,
        gender=gender,
        product_type=product_type,
        accessory_category_id=accessory_category_id,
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
        is_offer=is_offer,
    )

    if not images:
        raise HTTPException(
            status_code=400,
            detail="At least one product image is required",
        )

    data = validated.model_dump(exclude={"images"})
    if product_type == "contact_lens":
        data["price"], data["stock"] = get_contact_lens_summary(
            data["specifications"]
        )
    else:
        data = apply_product_variant_summary(data)

    product = Product(**data)
    uploaded_files: List[str] = []
    uploaded_variant_files: List[str] = []

    try:
        db.add(product)
        db.flush()
        uploaded_files = await upload_product_images(images, product.id, db)
        if parsed_variant_image_map:
            urls_by_variant, uploaded_variant_files = await upload_variant_images(
                variant_images or [], parsed_variant_image_map
            )
            updated_specifications = dict(product.specifications or {})
            updated_variants = []
            for variant in updated_specifications.get("variants", []):
                updated_variant = dict(variant)
                variant_id = str(updated_variant.get("id"))
                updated_variant["images"] = urls_by_variant.get(variant_id, [])
                updated_variants.append(updated_variant)
            updated_specifications["variants"] = updated_variants
            product.specifications = updated_specifications
        db.commit()
        db.refresh(product)

        return {
            "message": f"{product_type.replace('_', ' ').title()} product created successfully",
            "product_id": product.id,
        }
    except HTTPException:
        db.rollback()
        cleanup_uploaded_files(uploaded_files + uploaded_variant_files)
        raise
    except IntegrityError:
        db.rollback()
        cleanup_uploaded_files(uploaded_files + uploaded_variant_files)
        raise HTTPException(
            status_code=409,
            detail="Product could not be saved because of a database conflict",
        )
    except Exception:
        db.rollback()
        cleanup_uploaded_files(uploaded_files + uploaded_variant_files)
        raise


# ---------------------------------------------------------------------
# PUBLIC PRODUCT READ APIs
# ---------------------------------------------------------------------

@router.get("/products", response_model=List[ProductSchema])
def get_products(
    product_type: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    accessory_category_id: Optional[int] = Query(None),
    is_active: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Product)

    if product_type:
        product_type = validate_product_type(product_type)
        query = query.filter(Product.product_type == product_type)

    if category:
        query = query.filter(Product.category == category)

    if accessory_category_id is not None:
        query = query.filter(
            Product.accessory_category_id == accessory_category_id
        )

    if is_active is not None:
        query = query.filter(Product.is_active.is_(is_active))

    return query.order_by(Product.id.desc()).all()


@router.get("/products/{id}", response_model=ProductSchema)
def get_product_by_id(
    id: int,
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ---------------------------------------------------------------------
# UPDATE PRODUCT
# ---------------------------------------------------------------------

@router.put(f"/{ADMIN_SECRET_PATH}/update-product/{{id}}")
async def update_product(
    id: int,
    name: str = Form(...),
    description: Optional[str] = Form(None),
    brand: Optional[str] = Form(None),
    category: str = Form(...),
    gender: Optional[str] = Form(None),
    product_type: Optional[str] = Form(None),
    accessory_category_id: Optional[int] = Form(None),
    price: float = Form(...),
    original_price: Optional[float] = Form(None),
    frame_type: Optional[str] = Form(None),
    frame_shape: Optional[str] = Form(None),
    frame_material: Optional[str] = Form(None),
    lens_type: Optional[str] = Form(None),
    lens_features: str = Form("[]"),
    frame_colors: str = Form("[]"),
    sizes: str = Form("[]"),
    specifications: Optional[str] = Form(None),
    stock: int = Form(0),
    is_featured: bool = Form(False),
    is_active: bool = Form(True),
    is_offer: bool = Form(False),
    images: Optional[List[UploadFile]] = File(None),
    variant_images: Optional[List[UploadFile]] = File(None),
    variant_image_map: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # If an older frontend does not send product_type, preserve the
    # product's existing type rather than silently converting it to eyewear.
    resolved_type = validate_product_type(product_type or product.product_type)
    resolved_category_id = accessory_category_id
    if resolved_type == "accessory" and resolved_category_id is None:
        resolved_category_id = product.accessory_category_id

    accessory_category = validate_accessory_category(
        db, resolved_type, resolved_category_id
    )

    parsed_lens_features = parse_json_field(lens_features, [])
    parsed_frame_colors = parse_json_field(frame_colors, [])
    parsed_sizes = parse_json_field(sizes, [])
    parsed_specifications = (
        product.specifications
        if specifications is None
        else parse_json_field(specifications, {})
    )
    parsed_variant_image_map = parse_json_field(variant_image_map, [])
    if not isinstance(parsed_variant_image_map, list):
        raise HTTPException(status_code=400, detail="variant_image_map must be a JSON list")
    if variant_images and not parsed_variant_image_map:
        raise HTTPException(status_code=400, detail="variant_image_map is required when variant images are uploaded")
    if parsed_specifications.get("variant_type") in ("colour", "pack_size"):
        variant_items = parsed_specifications.get("variants", [])
        if not isinstance(variant_items, list) or not variant_items:
            raise HTTPException(status_code=422, detail="At least one product variant is required")
        valid_ids = {str(item.get("id", "")).strip() for item in variant_items if isinstance(item, dict)}
        mapped_ids = {str(item.get("variant_id", "")).strip() for item in parsed_variant_image_map if isinstance(item, dict)}
        if not mapped_ids.issubset(valid_ids):
            raise HTTPException(status_code=400, detail="Variant image mapping contains an unknown variant ID")
        for item in variant_items:
            if not isinstance(item, dict):
                raise HTTPException(status_code=422, detail="Each variant must be an object")
            if not item.get("images") and str(item.get("id", "")) not in mapped_ids:
                raise HTTPException(status_code=422, detail=f"Variant '{item.get('name', '')}' must have at least one image")
    elif variant_images or parsed_variant_image_map:
        raise HTTPException(status_code=400, detail="Variant images are only supported for colour or pack_size products")

    validated = validate_payload(
        name=name,
        description=description,
        brand=brand,
        category=accessory_category.name if accessory_category else category,
        gender=gender,
        product_type=resolved_type,
        accessory_category_id=resolved_category_id,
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
        is_offer=is_offer,
    )

    data = validated.model_dump(exclude={"images"})
    if resolved_type == "contact_lens":
        data["price"], data["stock"] = get_contact_lens_summary(
            data["specifications"]
        )
    else:
        data = apply_product_variant_summary(data)

    uploaded_files: List[str] = []
    uploaded_variant_files: List[str] = []
    try:
        if images:
            uploaded_files = await upload_product_images(images, product.id, db)

        if parsed_variant_image_map:
            variant_ids = {str(item.get("id")) for item in data["specifications"].get("variants", [])}
            mapped_ids = {str(item.get("variant_id", "")).strip() for item in parsed_variant_image_map if isinstance(item, dict)}
            if not mapped_ids.issubset(variant_ids):
                raise HTTPException(status_code=400, detail="Variant image mapping contains an unknown variant ID")
            urls_by_variant, uploaded_variant_files = await upload_variant_images(
                variant_images or [], parsed_variant_image_map
            )
            updated_specifications = dict(data["specifications"] or {})
            updated_variants = []
            for variant in updated_specifications.get("variants", []):
                updated_variant = dict(variant)
                variant_id = str(updated_variant.get("id"))
                existing_urls = list(updated_variant.get("images") or [])
                added_urls = urls_by_variant.get(variant_id, [])
                if len(existing_urls) + len(added_urls) > 10:
                    raise HTTPException(status_code=422, detail="A variant cannot have more than 10 images")
                updated_variant["images"] = existing_urls + added_urls
                updated_variants.append(updated_variant)
            updated_specifications["variants"] = updated_variants
            data["specifications"] = updated_specifications
            # Re-run the schema after merging uploaded public URLs.
            validated_after_upload = ProductCreate.model_validate(data)
            data = validated_after_upload.model_dump(exclude={"images"})
            data = apply_product_variant_summary(data)

        for field, value in data.items():
            setattr(product, field, value)

        db.commit()
        db.refresh(product)

        return {
            "message": f"{resolved_type.replace('_', ' ').title()} product updated successfully",
            "product_id": product.id,
        }
    except HTTPException:
        db.rollback()
        cleanup_uploaded_files(uploaded_files + uploaded_variant_files)
        raise
    except IntegrityError:
        db.rollback()
        cleanup_uploaded_files(uploaded_files + uploaded_variant_files)
        raise HTTPException(
            status_code=409,
            detail="Product update failed because of a database conflict",
        )
    except Exception:
        db.rollback()
        cleanup_uploaded_files(uploaded_files + uploaded_variant_files)
        raise


# ---------------------------------------------------------------------
# DELETE PRODUCT IMAGE
# ---------------------------------------------------------------------

@router.delete(f"/{ADMIN_SECRET_PATH}/delete-product-image/{{image_id}}")
def delete_product_image(
    image_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    image = db.query(ProductImage).filter(ProductImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")

    remove_storage_image(image.image_url)
    db.delete(image)
    db.commit()
    return {"message": "Product image deleted successfully"}


# ---------------------------------------------------------------------
# DELETE PRODUCT
# ---------------------------------------------------------------------

@router.delete(f"/{ADMIN_SECRET_PATH}/delete-product/{{id}}")
def delete_product(
    id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    image_urls = [image.image_url for image in product.images]
    try:
        db.delete(product)
        db.commit()
    except Exception:
        db.rollback()
        raise

    # Remove storage objects after the database transaction succeeds.
    for image_url in image_urls:
        remove_storage_image(image_url)

    return {"message": "Product deleted successfully"}
