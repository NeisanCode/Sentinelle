import { apiClient } from "@/lib/api/client";
import type { SystemStatus } from "@/features/system-status/types/system-status";

/**
 * Fetches the backend service status.
 * Kept in a feature service so UI components don't talk to the API directly.
 */
export async function getSystemStatus(): Promise<SystemStatus> {
  return apiClient.get<SystemStatus>("/api/v1/health", {
    // Status should reflect the current backend state.
    cache: "no-store",
  });
}
