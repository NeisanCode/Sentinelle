from fastapi import APIRouter, Depends

from api.health.controller import handle_health
from api.health.dependencies import get_health_context
from api.health.schema import HealthContext, HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health(context: HealthContext = Depends(get_health_context)) -> HealthResponse:
    return handle_health(context)
