import base64
from pathlib import Path
from typing import Optional
import uuid
import cloudinary
import cloudinary.uploader
from fastapi import UploadFile
from app.core.config import get_settings

settings = get_settings()


class CloudinaryService:
    """Handles media uploads to Cloudinary with local static fallback for dev environments."""

    def __init__(self) -> None:
        self.configured = bool(
            settings.CLOUDINARY_CLOUD_NAME
            and settings.CLOUDINARY_API_KEY
            and settings.CLOUDINARY_API_SECRET
        )
        if self.configured:
            cloudinary.config(
                cloud_name=settings.CLOUDINARY_CLOUD_NAME,
                api_key=settings.CLOUDINARY_API_KEY,
                api_secret=settings.CLOUDINARY_API_SECRET,
                secure=True,
            )

    async def upload_image(self, file: UploadFile, folder: str = "shoeverse/products") -> dict[str, str]:
        content = await file.read()
        if self.configured:
            encoded = base64.b64encode(content).decode("utf-8")
            data_uri = f"data:{file.content_type or 'image/jpeg'};base64,{encoded}"
            result = cloudinary.uploader.upload(
                data_uri,
                folder=folder,
                resource_type="image",
            )
            return {
                "url": result["secure_url"],
                "public_id": result["public_id"],
                "provider": "cloudinary",
            }

        # Local fallback inside static/uploads
        upload_dir = Path("static/uploads")
        upload_dir.mkdir(parents=True, exist_ok=True)
        ext = Path(file.filename or "image.png").suffix or ".png"
        filename = f"{uuid.uuid4().hex}{ext}"
        target = upload_dir / filename
        target.write_bytes(content)
        return {
            "url": f"/static/uploads/{filename}",
            "public_id": filename,
            "provider": "local",
        }


cloudinary_service = CloudinaryService()
