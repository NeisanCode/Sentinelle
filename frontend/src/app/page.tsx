import { Suspense } from "react";
import { SystemStatus } from "@/features/system-status/components/system-status";

export default function Home() {
  return (
    <Suspense fallback={<p>Loading API status...</p>}>
      <SystemStatus />
    </Suspense>
  );
}
