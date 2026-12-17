"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { env } from "@/config/env";
import type {
  DetectionMessage,
  ServerMessage,
} from "@/features/admin/types/camera-detection";
import { getRenderedVideoRect } from "@/features/admin/lib/video-overlay";

const WS_PATH = "/facial-recognition/ws/detect";
const TARGET_WIDTH = 480;
const SEND_INTERVAL_MS = 200;
const CAPTURE_QUALITY = 0.6;

function toWebSocketUrl(baseUrl: string): string {
  return `${baseUrl.replace(/^http/, "ws").replace(/\/$/, "")}${WS_PATH}`;
}

export function useCameraDetection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const sendIntervalRef = useRef<number | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastDetectionsRef = useRef<DetectionMessage | null>(null);
  const inFlightRef = useRef(false);

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [faceCount, setFaceCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const clearOverlay = useCallback(() => {
    const canvas = overlayRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    canvas.width = video.clientWidth;
    canvas.height = video.clientHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const drawDetections = useCallback(
    (message: DetectionMessage | null) => {
      const canvas = overlayRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      canvas.width = video.clientWidth;
      canvas.height = video.clientHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!message || message.faces.length === 0) return;

      const rendered = getRenderedVideoRect(video);
      const scaleX = rendered.width / message.width;
      const scaleY = rendered.height / message.height;

      ctx.lineWidth = 2;
      ctx.font = "14px sans-serif";

      for (const face of message.faces) {
        const x = rendered.x + face.bbox.x1 * scaleX;
        const y = rendered.y + face.bbox.y1 * scaleY;
        const width = (face.bbox.x2 - face.bbox.x1) * scaleX;
        const height = (face.bbox.y2 - face.bbox.y1) * scaleY;

        ctx.strokeStyle = "#22c55e";
        ctx.fillStyle = "rgba(34, 197, 94, 0.12)";
        ctx.strokeRect(x, y, width, height);
        ctx.fillRect(x, y, width, height);

        const label = `Face ${(face.score * 100).toFixed(0)}%`;
        const textWidth = ctx.measureText(label).width;
        const labelY = Math.max(18, y - 6);
        ctx.fillStyle = "rgba(34, 197, 94, 0.9)";
        ctx.fillRect(x, labelY - 14, textWidth + 10, 18);
        ctx.fillStyle = "#052e16";
        ctx.fillText(label, x + 5, labelY);
      }
    },
    [],
  );

  const stopDetectionSocket = useCallback(() => {
    if (sendIntervalRef.current !== null) {
      window.clearInterval(sendIntervalRef.current);
      sendIntervalRef.current = null;
    }

    const ws = wsRef.current;
    wsRef.current = null;
    if (ws) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send("close");
      }
      ws.close();
    }

    inFlightRef.current = false;
    lastDetectionsRef.current = null;
    setIsDetecting(false);
    setFaceCount(0);
    clearOverlay();
  }, [clearOverlay]);

  const stopCamera = useCallback(() => {
    stopDetectionSocket();

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, [stopDetectionSocket]);

  const startDetectionSocket = useCallback(
    (url: string) => {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsDetecting(true);
        setError(null);

        sendIntervalRef.current = window.setInterval(() => {
          const currentWs = wsRef.current;
          const video = videoRef.current;
          if (!currentWs || currentWs.readyState !== WebSocket.OPEN || !video) return;
          if (inFlightRef.current) return;
          if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) {
            return;
          }

          const captureCanvas =
            captureCanvasRef.current ?? document.createElement("canvas");
          captureCanvasRef.current = captureCanvas;

          const scale = TARGET_WIDTH / video.videoWidth;
          captureCanvas.width = TARGET_WIDTH;
          captureCanvas.height = Math.round(video.videoHeight * scale);

          const ctx = captureCanvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);

          captureCanvas.toBlob(
            (blob) => {
              if (blob && wsRef.current?.readyState === WebSocket.OPEN) {
                inFlightRef.current = true;
                wsRef.current.send(blob);
              }
            },
            "image/jpeg",
            CAPTURE_QUALITY,
          );
        }, SEND_INTERVAL_MS);
      };

      ws.onmessage = (event) => {
        inFlightRef.current = false;
        try {
          const data = JSON.parse(String(event.data)) as ServerMessage;
          if (data.type === "detections") {
            lastDetectionsRef.current = data;
            setFaceCount(data.count);
            drawDetections(data);
            return;
          }

          if (data.type === "error") {
            setError(data.message);
          }
        } catch {
          // Ignore malformed messages.
        }
      };

      ws.onerror = () => {
        setError("WebSocket connection error. Check that the backend is running.");
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (sendIntervalRef.current !== null) {
          window.clearInterval(sendIntervalRef.current);
          sendIntervalRef.current = null;
        }
        inFlightRef.current = false;
        setIsDetecting(false);
      };
    },
    [drawDetections],
  );

  const startCamera = useCallback(async () => {
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraOn(true);
      startDetectionSocket(toWebSocketUrl(env.wsBaseUrl));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to access the camera.";
      setError(message);
      stopCamera();
    }
  }, [startDetectionSocket, stopCamera]);

  useEffect(() => {
    const handleResize = () => {
      drawDetections(lastDetectionsRef.current);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (sendIntervalRef.current !== null) {
        window.clearInterval(sendIntervalRef.current);
      }
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws) {
        ws.close();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [drawDetections]);

  return {
    videoRef,
    overlayRef,
    isCameraOn,
    isDetecting,
    faceCount,
    error,
    startCamera,
    stopCamera,
    onVideoLoadedMetadata: () => drawDetections(lastDetectionsRef.current),
  };
}
