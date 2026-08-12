"use client";

import { useState } from "react";

type Action = "pause" | "resume";

export default function StatusControls() {
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(action: Action) {
    setPending(action);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

      const res = await fetch(`${apiUrl}/status/${action}`, {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? `Failed to ${action}`);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section
      aria-label="Status controls"
      className="rounded-[1.75rem] border border-[#dfe6df] bg-white p-6 shadow-[0_18px_55px_rgba(24,40,30,0.08)] sm:p-8"
    >
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-[#f0c8c2] bg-[#fff5f3] px-3.5 py-3 text-sm font-medium text-[#a4382c]"
        >
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => handleAction("pause")}
          disabled={pending !== null}
          aria-disabled={pending !== null}
          className="flex h-12 items-center justify-center rounded-xl border border-[#d8e1d9] bg-white px-4 text-sm font-semibold text-[#1b2a21] transition-colors hover:border-[#b8c8bb] hover:bg-[#f4f6f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d7a46] disabled:cursor-not-allowed disabled:border-[#e4e9e5] disabled:bg-[#f4f6f3] disabled:text-[#8b968e]"
        >
          {pending === "pause" ? "Pausing…" : "Pause"}
        </button>

        <button
          onClick={() => handleAction("resume")}
          disabled={pending !== null}
          aria-disabled={pending !== null}
          className="flex h-12 items-center justify-center rounded-xl bg-[#1d7a46] px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(29,122,70,0.2)] transition-colors hover:bg-[#17663a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d7a46] disabled:cursor-not-allowed disabled:bg-[#94a99b] disabled:shadow-none"
        >
          {pending === "resume" ? "Resuming…" : "Resume"}
        </button>
      </div>
    </section>
  );
}
