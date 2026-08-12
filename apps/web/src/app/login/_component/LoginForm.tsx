"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login, type LoginState } from "../actions";
import { loginSchema } from "@/schema/loginSchema";
import { useState } from "react";
import z from "zod";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-[#1d7a46] px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(29,122,70,0.2)] transition-colors hover:bg-[#17663a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d7a46] disabled:cursor-not-allowed disabled:bg-[#94a99b] disabled:shadow-none"
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export default function LoginForm() {
  const [clientErrors, setClientErrors] = useState<{
    email?: string[];
    password?: string[];
  }>({});

  const [serverState, formAction] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  const errors = {
    email: clientErrors.email ?? serverState.errors?.email,
    password: clientErrors.password ?? serverState.errors?.password,
  };

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const form = e.currentTarget;
    const data = {
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      password: (form.elements.namedItem("password") as HTMLInputElement).value,
    };

    const result = loginSchema.safeParse(data);

    if (!result.success) {
      e.preventDefault();
      setClientErrors(z.flattenError(result.error).fieldErrors);
      return;
    }

    setClientErrors({});
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[1.75rem] border border-[#dfe6df] bg-white p-6 shadow-[0_18px_55px_rgba(24,40,30,0.08)] sm:p-8"
    >
      {serverState.errors?.general && (
        <p
          role="alert"
          aria-live="polite"
          className="mb-5 rounded-xl border border-[#f0c8c2] bg-[#fff5f3] px-3.5 py-3 text-sm font-medium text-[#a4382c]"
        >
          {serverState.errors.general}
        </p>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-semibold text-[#1b2a21]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-invalid={!!errors.email}
          className="h-12 w-full rounded-xl border border-[#d8e1d9] bg-[#fbfcfb] px-3.5 text-sm text-[#1b2a21] outline-none transition-[border-color,box-shadow] placeholder:text-[#89958d] focus:border-[#1d7a46] focus:ring-4 focus:ring-[#1d7a46]/10 aria-[invalid=true]:border-[#c5483b] aria-[invalid=true]:focus:ring-[#c5483b]/10"
        />
        {errors.email && (
          <p
            id="email-error"
            role="alert"
            aria-live="polite"
            className="text-sm font-medium text-[#b23e32]"
          >
            {errors.email[0]}
          </p>
        )}
      </div>

      <div className="mt-5 space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-[#1b2a21]"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-describedby={errors.password ? "password-error" : undefined}
          aria-invalid={!!errors.password}
          className="h-12 w-full rounded-xl border border-[#d8e1d9] bg-[#fbfcfb] px-3.5 text-sm text-[#1b2a21] outline-none transition-[border-color,box-shadow] placeholder:text-[#89958d] focus:border-[#1d7a46] focus:ring-4 focus:ring-[#1d7a46]/10 aria-[invalid=true]:border-[#c5483b] aria-[invalid=true]:focus:ring-[#c5483b]/10"
        />
        {errors.password && (
          <p
            id="password-error"
            role="alert"
            aria-live="polite"
            className="text-sm font-medium text-[#b23e32]"
          >
            {errors.password[0]}
          </p>
        )}
      </div>

      <SubmitButton />
    </form>
  );
}
