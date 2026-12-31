import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database import engine, Base
from sqlalchemy import text

# Import all models before creating database tables.
from app.models import product, product_image, admin, accessory_category, offer_banner, site_setting

from app.routes.product import router as product_router
from app.routes.admin import router as admin_router
from app.routes.accessory_category import router as accessory_category_router
from app.routes.offer_banner import router as offer_banner_router
from app.routes.site_settings import router as site_settings_router

from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware


# Initialize database tables.
Base.metadata.create_all(bind=engine)

# Safe additive migration for existing production databases.
# create_all() does not add columns to an already-existing table.
with engine.begin() as connection:
    connection.execute(
        text(
            "ALTER TABLE products "
            "ADD COLUMN IF NOT EXISTS is_offer BOOLEAN NOT NULL DEFAULT FALSE"
        )
    )
    connection.execute(text("ALTER TABLE offer_banners ADD COLUMN IF NOT EXISTS discount_percent INTEGER NOT NULL DEFAULT 0"))
    connection.execute(text("ALTER TABLE offer_banners ADD COLUMN IF NOT EXISTS max_discount_percent INTEGER NOT NULL DEFAULT 100"))
    connection.execute(text("ALTER TABLE offer_banners ADD COLUMN IF NOT EXISTS applies_to VARCHAR(255) NOT NULL DEFAULT 'all'"))
    connection.execute(text("ALTER TABLE offer_banners ALTER COLUMN applies_to TYPE VARCHAR(255)"))


# Create FastAPI application.
# app = FastAPI(title="Visiglasses API")
IS_PRODUCTION = (
    os.getenv("ENVIRONMENT", "").lower() == "production"
)

app = FastAPI(
    title="Visiglasses API",
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)

# Rate limiting.
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)


@app.exception_handler(RateLimitExceeded)
def rate_limit_handler(request, exc):
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many login attempts. Try again later."},
    )


# CORS configuration.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "https://visiglasses.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers.
app.include_router(product_router)
app.include_router(admin_router)
app.include_router(accessory_category_router)
app.include_router(offer_banner_router)
app.include_router(site_settings_router)


@app.get("/")
def root():
    return {
        "message": "Visiglasses Backend Running",
        "status": "healthy",
    }


@app.api_route("/health",methods=["GET","HEAD"])
def health_check():
    return{
        "status":"ok",
        "service":"visiglasses"
    }