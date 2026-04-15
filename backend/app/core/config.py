"""Hardcoded emergency config to bypass Pydantic Settings issues in production."""
import os
from functools import lru_cache
from typing import Literal
from dotenv import load_dotenv

load_dotenv()

class Settings:
    def __init__(self):
        self.GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")
        self.DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./govbridge_dev.db")
        self.ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
        self.LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
        self.MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "10"))
        self.RATE_LIMIT_PER_MINUTE = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))
        self.GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        
        origins = os.getenv("ALLOWED_ORIGINS", "")
        if origins:
            self.ALLOWED_ORIGINS = [o.strip() for o in origins.split(",") if o.strip()]
        else:
            self.ALLOWED_ORIGINS = [
                "http://localhost:5173",
                "https://govbridge-ui-udgx7vrp3q-uc.a.run.app",
            ]

    @property
    def max_upload_bytes(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"

@lru_cache
def get_settings() -> Settings:
    return Settings()
