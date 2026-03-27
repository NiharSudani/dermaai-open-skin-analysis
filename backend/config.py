import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


PROJECT_ROOT = Path(__file__).resolve().parent.parent
ENV_PATH = PROJECT_ROOT / ".env"
load_dotenv(ENV_PATH)


@dataclass(frozen=True)
class Settings:
    """Runtime configuration loaded from environment variables."""

    gemini_api_key: str
    mongodb_uri: str
    twilio_account_sid: str | None
    twilio_auth_token: str | None
    twilio_verify_service_sid: str | None
    admin_username: str
    admin_password: str
    host: str
    port: int
    debug: bool


def _to_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def get_settings() -> Settings:
    """Build typed runtime settings with safe defaults."""

    gemini_api_key = os.environ.get("GEMINI_API_KEY", "")
    if not gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not set. Add it to your .env file.")

    return Settings(
        gemini_api_key=gemini_api_key,
        mongodb_uri=os.environ.get("MONGODB_URI", "mongodb://localhost:27017/DermaAIDB"),
        twilio_account_sid=os.environ.get("TWILIO_ACCOUNT_SID"),
        twilio_auth_token=os.environ.get("TWILIO_AUTH_TOKEN"),
        twilio_verify_service_sid=os.environ.get("TWILIO_VERIFY_SERVICE_SID"),
        admin_username=os.environ.get("ADMIN_USERNAME", "admin"),
        admin_password=os.environ.get("ADMIN_PASSWORD", "admin123"),
        host=os.environ.get("BACKEND_HOST", "0.0.0.0"),
        port=int(os.environ.get("BACKEND_PORT", "5000")),
        debug=_to_bool(os.environ.get("BACKEND_DEBUG"), default=False),
    )
