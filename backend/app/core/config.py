from functools import lru_cache
from pathlib import Path
from typing import Literal
from urllib.parse import quote

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# Load config from the project root .env (single source of truth for the whole app)
ENV_FILE = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",  # ignore les autres variables du .env
    )

    postgres_user: str = "postgres"
    postgres_password: SecretStr  # obligatoire
    postgres_db: str = "sentinelle_vector"
    postgres_host: str = "localhost"
    postgres_port: int = 5432

    # "cpu" or "gpu" (NVIDIA CUDA only)
    face_inference_device: Literal["cpu", "gpu"] = "cpu"

    @property
    def database_url(self) -> str:
        user = quote(self.postgres_user, safe="")
        password = quote(self.postgres_password.get_secret_value(), safe="")
        return (
            f"postgresql+psycopg://{user}:{password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()  # pyright: ignore[reportCallIssue]
