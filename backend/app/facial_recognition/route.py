from fastapi import APIRouter, WebSocket

from app.facial_recognition.controller import FacialRecognitionController

router = APIRouter(prefix="/facial-recognition", tags=["facial-recognition"])
controller = FacialRecognitionController()


@router.websocket("/ws/detect")
async def detect_faces_stream(websocket: WebSocket) -> None:
    """Websocket endpoint for real-time face detection.

    This endpoint is intended for local camera/frame streaming tests.
    For production camera ingestion (e.g. Hikvision), the same detection service
    can be reused behind an RTSP capture worker/stream pipeline.
    """
    await controller.handle_detection_stream(websocket)
