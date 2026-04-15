"""Application configuration settings.

Loads all configuration from environment variables with sensible defaults
for local development. Uses ``lru_cache`` to ensure a single Settings
instance is created per process.

Environment Variables:
    GOOGLE_API_KEY:       Primary Google / Gemini API key (required in prod).
    GEMINI_API_KEY:       Alias for GOOGLE_API_KEY (backward compat).
    DATABASE_URL:         SQLAlchemy async database URL.
    ENVIRONMENT:          Runtime environment (``development`` | ``production``).
    LOG_LEVEL:            Structured log level (default ``INFO``).
    MAX_UPLOAD_SIZE_MB:   Maximum file upload size in MB (default ``10``).
    RATE_LIMIT_PER_MINUTE: API rate limit per IP per minute (default ``60``).
    GEMINI_MODEL:         Gemini model name (default ``gemini-3.1-flash``).
    GOOGLE_CLOUD_PROJECT: GCP project ID for Cloud services.
    ALLOWED_ORIGINS:      Comma-separated list of permitted CORS origins.

Security Note:
    GOOGLE_API_KEY / GEMINI_API_KEY are **never** logged or exposed in
    responses. They are accessed only inside the Gemini service module.
"""
from __future__ import annotations

import os
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Strongly-typed application settings loaded from environment variables."""

    def __init__(self) -> None:
        # ── API Keys (never logged) ──────────────────────────────────────────
        self.GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
        self.GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

        # ── Database ─────────────────────────────────────────────────────────
        self.DATABASE_URL: str = os.getenv(
            "DATABASE_URL", "sqlite+aiosqlite:///./govbridge_dev.db"
        )

        # ── Runtime ──────────────────────────────────────────────────────────
        self.ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
        self.LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

        # ── Limits ───────────────────────────────────────────────────────────
        self.MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "10"))
        self.RATE_LIMIT_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))

        # ── Google AI ────────────────────────────────────────────────────────
        # Primary model: Gemini 3.1 Flash — fastest multimodal model with
        # Google Search Grounding (google_search_retrieval) support
        self.GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite-preview")

        # ── Google Cloud ─────────────────────────────────────────────────────
        self.GOOGLE_CLOUD_PROJECT: str = os.getenv("GOOGLE_CLOUD_PROJECT", "")

        # ── CORS — explicitly list allowed origins; '*' is NEVER used ───────
        origins_raw = os.getenv("ALLOWED_ORIGINS", "")
        if origins_raw:
            self.ALLOWED_ORIGINS: list[str] = [
                o.strip() for o in origins_raw.split(",") if o.strip()
            ]
        else:
            self.ALLOWED_ORIGINS = [
                "http://localhost:5173",
                "http://localhost:3000",
                # Production: Google Cloud Run frontend
                "https://govbridge-frontend-92069572290.us-central1.run.app",
            ]

    @property
    def max_upload_bytes(self) -> int:
        """Maximum upload size in bytes derived from MAX_UPLOAD_SIZE_MB."""
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024

    @property
    def is_production(self) -> bool:
        """Return ``True`` when running in the production environment."""
        return self.ENVIRONMENT == "production"


@lru_cache
def get_settings() -> Settings:
    """Return the cached application settings singleton."""
    return Settings()
