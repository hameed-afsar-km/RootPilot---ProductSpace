from fastapi import APIRouter
from pydantic import BaseModel
from services.settings_service import settings

router = APIRouter(prefix="/api/settings", tags=["settings"])

class UpdateSettingsRequest(BaseModel):
    model: str
    ollama_host: str | None = None

@router.get("")
async def get_settings():
    ollama_connected = await settings.check_ollama_status()
    return {
        "settings": settings.get_dict(),
        "ollama_connected": ollama_connected,
    }

@router.post("")
async def update_settings(req: UpdateSettingsRequest):
    if req.model in ["gemini-1.5-flash", "gemma2:2b"]:
        settings.active_model = req.model
    if req.ollama_host:
        settings.ollama_host = req.ollama_host
        
    ollama_connected = await settings.check_ollama_status()
    return {
        "success": True,
        "settings": settings.get_dict(),
        "ollama_connected": ollama_connected,
    }
