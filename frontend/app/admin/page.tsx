"use client";

import { useEffect, useRef, useState } from "react";

type Detection = {
  bbox: { x1: number; y1: number; x2: number; y2: number };
  score: number;
};

type DetectionMessage = {
  type: "detections";
  width: number;
  height: number;
  count: number;
  faces: Detection[];
};

type ErrorMessage = {
  type: "error";
  message: string;
};

type ServerMessage = DetectionMessage | ErrorMessage;

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const wsUrl = `${apiBaseUrl.replace(/^http/, "ws")}/facial-recognition/ws/detect`;

function getRenderedVideoRect(video: HTMLVideoElement) {
  const videoWidth = video.videoWidth;
  const videoHeight = video.videoHeight;
  const elementWidth = video.clientWidth;
  const elementHeight = video.clientHeight;

  if (!videoWidth || !videoHeight || !elementWidth || !elementHeight) {
    return { x: 0, y: 0, width: elementWidth, height: elementHeight };
  }

  const videoRatio = videoWidth / videoHeight;
  const elementRatio = elementWidth / elementHeight;

  let width = elementWidth;
  let height = elementHeight;
  let x = 0;
  let y = 0;

  // Mirrors object-contain layout.
  if (elementRatio > videoRatio) {
    height = elementHeight;
    width = height * videoRatio;
    x = (elementWidth - width) / 2;
  } else {
    width = elementWidth;
    height = width / videoRatio;
    y = (elementHeight - height) / 2;
  }

  return { x, y, width, height };
}

export default function AdminPage() {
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

  const clearOverlay = () => {
    const canvas = overlayRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    canvas.width = video.clientWidth;
    canvas.height = video.clientHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const drawDetections = (message: DetectionMessage | null) => {
    const canvas = overlayRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const displayWidth = video.clientWidth;
    const displayHeight = video.clientHeight;
    canvas.width = displayWidth;
    canvas.height = displayHeight;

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
  };

  const stopDetectionSocket = () => {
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
  };

  const stopCamera = () => {
    stopDetectionSocket();

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  };

  const startDetectionSocket = () => {
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsDetecting(true);
      setError(null);

      // Send frames at a small, steady rate for real-time detection.
      sendIntervalRef.current = window.setInterval(() => {
        const currentWs = wsRef.current;
        const video = videoRef.current;
        if (!currentWs || currentWs.readyState !== WebSocket.OPEN || !video) return;
        if (inFlightRef.current) return; // avoid backlog/lag when inference is slow (CPU)
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth) return;

        const captureCanvas =
          captureCanvasRef.current ?? document.createElement("canvas");
        captureCanvasRef.current = captureCanvas;

        // Keep frame size modest to reduce latency.
        const targetWidth = 480;
        const scale = targetWidth / video.videoWidth;
        captureCanvas.width = targetWidth;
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
          0.6,
        );
      }, 200);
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
  };

  const startCamera = async () => {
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
      startDetectionSocket();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to access the camera.";
      setError(message);
      stopCamera();
    }
  };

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="h-dvh overflow-hidden bg-zinc-50 px-4 py-4 text-zinc-900">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
              Admin
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Camera monitoring
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600">
            <p className="rounded-md bg-white px-3 py-1.5 ring-1 ring-zinc-200">
              Camera: <span className="font-medium text-zinc-900">{isCameraOn ? "On" : "Off"}</span>
              {" · "}
              Detection: <span className="font-medium text-zinc-900">{isDetecting ? "Connected" : "Idle"}</span>
              {" · "}
              Faces: <span className="font-medium text-zinc-900">{faceCount}</span>
            </p>

            {!isCameraOn ? (
              <button
                type="button"
                onClick={startCamera}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
              >
                Open camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100"
              >
                Stop camera
              </button>
            )}
          </div>
        </header>

        <section className="flex min-h-0 flex-1 flex-col rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-contain"
              onLoadedMetadata={() => drawDetections(lastDetectionsRef.current)}
            />
            <canvas
              ref={overlayRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            {!isCameraOn && !error && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                <p className="mx-auto w-fit max-w-full rounded-md bg-black/55 px-3 py-2 text-center text-sm text-zinc-100 backdrop-blur-sm">
                  Camera frame ready. Click &quot;Open camera&quot; to start the live feed and face detection.
                </p>
              </div>
            )}

            {error && (
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="rounded-lg border border-red-300/40 bg-red-950/75 px-3 py-2 text-sm text-red-100 backdrop-blur-sm">
                  {error}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
