from __future__ import annotations

import base64
from typing import Any

import cv2
import numpy as np


class FacialRecognitionService:
    """Business logic for face detection on image frames.

    The service is intentionally lightweight for the websocket camera test flow:
    it accepts encoded frames, runs detection, and returns normalized detection
    payloads that the frontend can render as overlay squares.
    """

    def __init__(self) -> None:
        self._engine = None

    def _get_engine(self):
        # Lazy import/init so the API can boot without loading the model unless needed.
        if self._engine is None:
            from insightface.app import FaceAnalysis

            app = FaceAnalysis(
                name="buffalo_l",
                providers=[
                    ("CUDAExecutionProvider", {"device_id": 0}),
                    "CPUExecutionProvider",
                ],
            )
            # ctx_id=0 prefers GPU when available; provider list handles CPU fallback.
            app.prepare(ctx_id=0, det_size=(640, 640))
            self._engine = app
        return self._engine

    def decode_frame(self, payload: bytes | str) -> np.ndarray:
        """Decode a websocket frame payload into an OpenCV BGR image."""
        if isinstance(payload, str):
            # Accept either raw base64 or a data URL.
            if "," in payload:
                payload = payload.split(",", 1)[1]
            try:
                payload = base64.b64decode(payload, validate=False)
            except Exception as exc:  # noqa: BLE001
                raise ValueError("Invalid base64 frame payload") from exc

        image_array = np.frombuffer(payload, dtype=np.uint8)
        frame = cv2.imdecode(image_array, cv2.IMREAD_COLOR)
        if frame is None:
            raise ValueError("Unable to decode image frame")
        return frame

    def detect_faces(self, frame: np.ndarray) -> list[dict[str, Any]]:
        """Run face detection and return serializable bounding boxes."""
        engine = self._get_engine()
        faces = engine.get(frame)
        detections: list[dict[str, Any]] = []
        for face in faces:
            x1, y1, x2, y2 = [int(v) for v in face.bbox.tolist()]
            detections.append(
                {
                    "bbox": {"x1": x1, "y1": y1, "x2": x2, "y2": y2},
                    "score": float(face.det_score),
                }
            )
        return detections

    def process_frame(self, payload: bytes | str) -> dict[str, Any]:
        """Decode a frame and return detection results."""
        frame = self.decode_frame(payload)
        height, width = frame.shape[:2]
        detections = self.detect_faces(frame)
        return {
            "type": "detections",
            "width": width,
            "height": height,
            "count": len(detections),
            "faces": detections,
        }
