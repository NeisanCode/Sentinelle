"use client";

import { useCameraDetection } from "@/features/admin/hooks/use-camera-detection";

export function CameraMonitoring() {
  const {
    videoRef,
    overlayRef,
    isCameraOn,
    isDetecting,
    faceCount,
    error,
    startCamera,
    stopCamera,
    onVideoLoadedMetadata,
  } = useCameraDetection();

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
              Camera:{" "}
              <span className="font-medium text-zinc-900">
                {isCameraOn ? "On" : "Off"}
              </span>
              {" · "}
              Detection:{" "}
              <span className="font-medium text-zinc-900">
                {isDetecting ? "Connected" : "Idle"}
              </span>
              {" · "}
              Faces:{" "}
              <span className="font-medium text-zinc-900">{faceCount}</span>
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
              onLoadedMetadata={onVideoLoadedMetadata}
            />
            <canvas
              ref={overlayRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            {!isCameraOn && !error && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                <p className="mx-auto w-fit max-w-full rounded-md bg-black/55 px-3 py-2 text-center text-sm text-zinc-100 backdrop-blur-sm">
                  Camera frame ready. Click &quot;Open camera&quot; to start the
                  live feed and face detection.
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
