# Fake API

Standalone fake API for frontend development. It is separate from `backend/`, which remains the real FastAPI application.

## Module approach

Each API module owns everything it needs:

```text
api/
├── core/
│   └── config.py
├── health/
│   ├── controller.py
│   ├── dependencies.py
│   ├── route.py
│   ├── repository.py
│   ├── schema.py
│   └── service.py
├── main.py
└── router.py
```

- `route.py` — HTTP endpoints only
- `controller.py` — request orchestration
- `service.py` — module logic
- `repository.py` — fake data source
- `schema.py` — Pydantic models
- `dependencies.py` — FastAPI dependencies

`router.py` aggregates module routers. `main.py` creates the app and mounts the versioned router.

## Setup

```bash
cd api
uv sync
# Configure the project root .env (single source of truth for the whole repo)
cp ../.env.example ../.env   # from repo root, only if you don't have one yet
cd ..
api/.venv/bin/python -m uvicorn api.main:app --reload --port 8000
```

The API reads its configuration from the project root `.env` (see `api/core/config.py`).

Open <http://localhost:8000/docs>.

Available fake endpoint:

```text
GET /api/v1/health
```

## Adding a module

1. Create `api/<module>/` with `route.py`, `controller.py`, `service.py`, `repository.py`, `schema.py`, and `dependencies.py` as needed.
2. Define an `APIRouter` in `api/<module>/route.py`.
3. Include it in `api/router.py`.
