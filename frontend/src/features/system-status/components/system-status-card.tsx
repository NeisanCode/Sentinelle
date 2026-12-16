import type { SystemStatus } from "@/features/system-status/types/system-status";

type SystemStatusCardProps = {
  status: SystemStatus;
};

export function SystemStatusCard({ status }: SystemStatusCardProps) {
  return (
    <main>
      <h1>{status.service}</h1>
      <p>Status: {status.status}</p>
      <p>Version: {status.version}</p>
    </main>
  );
}
