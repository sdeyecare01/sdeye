import os
import uuid
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.site_setting import SiteSetting
from app.utils.security import get_current_admin
from app.utils.supabase_client import supabase

load_dotenv()

ADMIN_SECRET_PATH = os.getenv("ADMIN_SECRET_PATH")
SUPABASE_URL = os.getenv("SUPABASE_URL")
if not ADMIN_SECRET_PATH or not SUPABASE_URL:
    raise ValueError("ADMIN_SECRET_PATH and SUPABASE_URL must be set")

router = APIRouter(tags=["Site Settings"])
BUCKET_NAME = "product-images"
MAX_VIDEO_SIZE = 50 * 1024 * 1024
ALLOWED_VIDEO_TYPES = {
    ".mp4": ("video/mp4", b"ftyp"),
    ".webm": ("video/webm", bytes.fromhex("1A45DFA3")),
}


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def remove_video(storage_path: str | None):
    if not storage_path:
        return
    try:
        supabase.storage.from_(BUCKET_NAME).remove([storage_path])
    except Exception:
        pass


@router.get("/site-settings/hero-video")
def get_hero_video(db: Session = Depends(get_db)):
    setting = db.query(SiteSetting).filter(SiteSetting.setting_key == "hero_video").first()
    return {"hero_video_url": setting.setting_value if setting else None}


@router.put(f"/{ADMIN_SECRET_PATH}/site-settings/hero-video")
async def update_hero_video(
    video: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    if not video.filename:
        raise HTTPException(status_code=400, detail="Please choose a hero background video.")
    extension = Path(video.filename).suffix.lower()
    if extension not in ALLOWED_VIDEO_TYPES:
        raise HTTPException(status_code=400, detail="Only MP4 and WEBM videos are supported.")
    content_type, signature = ALLOWED_VIDEO_TYPES[extension]
    content = await video.read()
    if not content:
        raise HTTPException(status_code=400, detail="The selected video is empty.")
    if len(content) > MAX_VIDEO_SIZE:
        raise HTTPException(status_code=400, detail="Hero video must be 50 MB or smaller.")
    if signature not in content[:32]:
        raise HTTPException(status_code=400, detail="The video content does not match its file type.")

    storage_path = f"hero/{uuid.uuid4().hex}{extension}"
    try:
        supabase.storage.from_(BUCKET_NAME).upload(
            storage_path, content,
            {"content-type": content_type, "upsert": "false"},
        )
    except Exception:
        raise HTTPException(status_code=500, detail="Hero video upload failed. Check the product-images storage bucket.")

    video_url = f"{SUPABASE_URL}/storage/v1/object/public/{BUCKET_NAME}/{storage_path}"
    try:
        setting = db.query(SiteSetting).filter(SiteSetting.setting_key == "hero_video").first()
        old_path = setting.storage_path if setting else None
        if setting is None:
            setting = SiteSetting(setting_key="hero_video", setting_value=video_url, storage_path=storage_path)
            db.add(setting)
        else:
            setting.setting_value = video_url
            setting.storage_path = storage_path
        db.commit()
        db.refresh(setting)
        if old_path and old_path != storage_path:
            remove_video(old_path)
        return {"hero_video_url": setting.setting_value}
    except Exception:
        db.rollback()
        remove_video(storage_path)
        raise
