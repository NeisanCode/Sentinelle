from sqlalchemy import text

from app.database.engine import engine


def test_postgresql_connection() -> None:
    """Verify that the application can connect to PostgreSQL and run a simple query."""
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))
        assert result.scalar_one() == 1
