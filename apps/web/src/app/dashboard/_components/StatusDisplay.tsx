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
    return (
      <p className="rounded-[1.75rem] border border-[#dfe6df] bg-white p-6 text-sm font-medium text-[#617066] shadow-[0_18px_55px_rgba(24,40,30,0.08)] sm:p-8">
        Connecting…
      </p>
    );
  }

  if (connection === "error" && !snapshot) {
    return (
      <p className="rounded-[1.75rem] border border-[#f0c8c2] bg-[#fff5f3] p-6 text-sm font-medium text-[#a4382c] shadow-[0_18px_55px_rgba(24,40,30,0.08)] sm:p-8">
        Could not connect to status service. Retrying…
      </p>
    );
  }

  if (!snapshot) {
    return (
      <p className="rounded-[1.75rem] border border-[#dfe6df] bg-white p-6 text-sm font-medium text-[#617066] shadow-[0_18px_55px_rgba(24,40,30,0.08)] sm:p-8">
        Waiting for first update…
      </p>
    );
  }

  return (
    <section
      aria-live="polite"
      className="rounded-[1.75rem] border border-[#dfe6df] bg-white p-6 shadow-[0_18px_55px_rgba(24,40,30,0.08)] sm:p-8"
    >
      <p className="text-sm font-semibold text-[#617066]">Current status</p>
      <p className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-[#1b2a21] sm:text-5xl">
        {snapshot.status}
      </p>

      <div className="mt-8 flex items-center justify-between border-t border-[#e6ece7] pt-5">
        <span className="text-sm font-medium text-[#617066]">
          Automatic changes
        </span>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
            snapshot.paused
              ? "bg-[#f7ead6] text-[#975917]"
              : "bg-[#e7f4ec] text-[#17663a]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${
              snapshot.paused ? "bg-[#c67b28]" : "bg-[#269353]"
            }`}
          />
          {snapshot.paused ? "Paused" : "Running"}
        </span>
      </div>
    </section>
  );
}
