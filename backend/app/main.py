from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.facial_recognition.route import router as facial_recognition_router
from app.health.route import router as health_router

APP_VERSION = "0.1.0"

app = FastAPI()

origins = [
    "http://localhost:3000",  # Next.js development address
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Or use ["*"] to allow all during development (not recommended for production)
    allow_credentials=True,  # Allow carrying credentials (such as Cookies, Authorization headers)
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all request headers
)

app.include_router(health_router)
app.include_router(facial_recognition_router)


@app.get("/")
def home():
    return {
        "service": "my-api",
        "version": APP_VERSION,
        "status": "ok",
    }


@app.get("/json/version")
def get_version() -> dict[str, str]:
    return {"version": APP_VERSION}
