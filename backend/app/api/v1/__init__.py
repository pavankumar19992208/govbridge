"""API v1 router aggregator."""
from fastapi import APIRouter

from app.api.v1 import profile, schemes, tasks, upload, voice

api_router = APIRouter(prefix="/api")
api_router.include_router(schemes.router)
api_router.include_router(profile.router)
api_router.include_router(tasks.router)
api_router.include_router(voice.router)
api_router.include_router(upload.router)
