import os
from pathlib import Path

from dotenv import load_dotenv

# Load config from the project root .env (single source of truth for the whole app)
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_FILE)


class Settings:
    def __init__(self) -> None:
        self.app_name = os.getenv("APP_NAME", "Sentinelle Fake API")
        self.app_version = os.getenv("APP_VERSION", "0.1.0")
        self.api_prefix = os.getenv("API_PREFIX", "/api/v1")
        self.cors_origins = [
            origin.strip()
            for origin in os.getenv(
                "CORS_ORIGINS",
                "http://localhost:3000,http://127.0.0.1:3000",
            ).split(",")
            if origin.strip()
        ]


settings = Settings()
