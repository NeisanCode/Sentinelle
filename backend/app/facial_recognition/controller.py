from __future__ import annotations

from fastapi import WebSocket, WebSocketDisconnect

from app.facial_recognition.service import FacialRecognitionService


class FacialRecognitionController:
    """Controller layer for facial recognition endpoints."""

    def __init__(self, service: FacialRecognitionService | None = None) -> None:
        self.service = service or FacialRecognitionService()

    async def handle_detection_stream(self, websocket: WebSocket) -> None:
        """Receive frames over websocket and return detected face bounding boxes.

        Expected client messages:
        - binary: JPEG/PNG image bytes
        - text: base64 image payload (optionally a data URL)

        Server responses:
        - JSON object with detection results
        - JSON error object when a frame cannot be processed
        """
        await websocket.accept()
        try:
            while True:
                message = await websocket.receive()

                if message.get("type") == "websocket.disconnect":
                    break

                payload: bytes | str | None = None
                if message.get("bytes") is not None:
                    payload = message["bytes"]
                elif message.get("text") is not None:
                    payload = message["text"]

                if payload is None:
                    continue

                # Allow clients to send a simple stop message.
                if isinstance(payload, str) and payload.strip().lower() == "close":
                    break

                try:
                    result = self.service.process_frame(payload)
                    await websocket.send_json(result)
                except ValueError as exc:
                    await websocket.send_json({"type": "error", "message": str(exc)})
                except Exception:
                    # Keep the socket alive for the next frame; client can decide to stop.
                    await websocket.send_json(
                        {
                            "type": "error",
                            "message": "Failed to process frame for face detection.",
                        }
                    )
        except WebSocketDisconnect:
            return
