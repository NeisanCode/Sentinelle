import { getSystemStatus } from "@/features/system-status/services/get-system-status";
import { SystemStatusCard } from "@/features/system-status/components/system-status-card";
import type { SystemStatus as SystemStatusType } from "@/features/system-status/types/system-status";

async function loadSystemStatus(): Promise<
  { status: SystemStatusType; error: null } | { status: null; error: string }
> {
  try {
    const status = await getSystemStatus();
    return { status, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reach the API";
    return { status: null, error: message };
  }
}

export async function SystemStatus() {
  const { status, error } = await loadSystemStatus();

  if (error) return <p>API error: {error}</p>;
  if (!status) return <p>Unable to load API status.</p>;

  return <SystemStatusCard status={status} />;
}
