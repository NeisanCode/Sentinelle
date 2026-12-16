from api.health.schema import HealthContext, HealthResponse
from api.health.service import get_health_status


def handle_health(context: HealthContext) -> HealthResponse:
    return get_health_status(context)
