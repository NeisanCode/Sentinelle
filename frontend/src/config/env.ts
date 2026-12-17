const DEFAULT_API_BASE_URL = "http://localhost:8000";

function normalizeBaseUrl(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

export const env = {
  apiBaseUrl: normalizeBaseUrl(
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE_URL,
  ),
  wsBaseUrl: normalizeBaseUrl(
    process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000",
  ),
} as const;
