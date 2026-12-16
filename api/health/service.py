from api.health.repository import read_status
from api.health.schema import HealthContext, HealthResponse


def get_health_status(context: HealthContext) -> HealthResponse:
    return read_status(context)
