from typing import NamedTuple

from pydantic import BaseModel


class HealthContext(NamedTuple):
    service: str
    version: str


class HealthResponse(BaseModel):
    service: str
    version: str
    status: str
