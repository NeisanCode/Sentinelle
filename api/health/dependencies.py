from api.core.config import settings
from api.health.schema import HealthContext


def get_health_context() -> HealthContext:
    return HealthContext(
        service=settings.app_name,
        version=settings.app_version,
    )
