"use client";

import { useEffect, useState } from "react";

type ApiStatus = {
  service: string;
  version: string;
  status: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function Home() {
  const [apiStatus, setApiStatus] = useState<ApiStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function getApiStatus() {
      try {
        const response = await fetch(`${apiBaseUrl}/`);

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        setApiStatus(await response.json());
      } catch (requestError) {
        setError(
          requestError instanceof Error ? requestError.message : "Unable to reach the API",
        );
      }
    }

    void getApiStatus();
  }, []);

  if (error) {
    return <p>API error: {error}</p>;
  }

  if (!apiStatus) {
    return <p>Loading API status...</p>;
  }

  return (
    <main>
      <h1>{apiStatus.service}</h1>
      <p>Status: {apiStatus.status}</p>
      <p>Version: {apiStatus.version}</p>
    </main>
  );
}
