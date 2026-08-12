"use client";

import { useTransition } from "react";
import { logout } from "@/app/login/actions";

export default function Header() {
  const [pending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(() => {
      logout();
    });
  }

  return (
    <header className="border-b border-[#dfe6df] bg-white/90">
      <div className="mx-auto flex h-18 w-full max-w-3xl items-center justify-between px-5 sm:px-8">
        <span className="text-sm font-semibold tracking-[-0.01em] text-[#1b2a21]">
          Status Management
        </span>

        <button
          onClick={handleLogout}
          disabled={pending}
          aria-disabled={pending}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-[#d8e1d9] bg-white px-4 text-sm font-semibold text-[#1b2a21] transition-colors hover:border-[#b8c8bb] hover:bg-[#f4f6f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d7a46] disabled:cursor-not-allowed disabled:border-[#e4e9e5] disabled:bg-[#f4f6f3] disabled:text-[#8b968e]"
        >
          {pending ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </header>
  );
}
