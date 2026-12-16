from api.health.schema import HealthContext, HealthResponse


def read_status(context: HealthContext) -> HealthResponse:
    return HealthResponse(
        service=context.service,
        version=context.version,
        status="ok",
    )
