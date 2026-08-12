"use client";

import { useEffect, useState } from "react";

type StatusSnapshot = {
  status: "pending" | "accepted" | "blocked";
  paused: boolean;
};

type ConnectionState = "connecting" | "open" | "error";

export default function StatusDisplay() {
  const [snapshot, setSnapshot] = useState<StatusSnapshot | null>(null);
  const [connection, setConnection] = useState<ConnectionState>("connecting");

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    console.log(`${apiUrl}/status/events`);
    const es = new EventSource(`${apiUrl}/status/events`, {
      withCredentials: true,
    });

    es.onopen = () => {
      setConnection("open");
    };

    es.addEventListener("status", (e) => {
      const data = JSON.parse(e.data) as StatusSnapshot;
      setSnapshot(data);
    });

    es.onerror = () => {
      setConnection("error");
    };

    return () => {
      es.close();
    };
  }, []);

  if (connection === "connecting") {
    return <p>Connecting…</p>;
  }

  if (connection === "error" && !snapshot) {
    return <p>Could not connect to status service. Retrying…</p>;
  }

  if (!snapshot) {
    return <p>Waiting for first update…</p>;
  }

  return (
    <div>
      <p>Status: {snapshot.status}</p>
      <p>Paused: {snapshot.paused ? "Yes" : "No"}</p>
    </div>
  );
}
