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
    <button type="submit" disabled={pending} aria-disabled={pending}>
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
    <form action={formAction} onSubmit={handleSubmit} noValidate>
      {serverState.errors?.general && (
        <p role="alert" aria-live="polite">
          {serverState.errors.general}
        </p>
      )}

      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-invalid={!!errors.email}
        />
        {errors.email && (
          <p id="email-error" role="alert" aria-live="polite">
            {errors.email[0]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-describedby={errors.password ? "password-error" : undefined}
          aria-invalid={!!errors.password}
        />
        {errors.password && (
          <p id="password-error" role="alert" aria-live="polite">
            {errors.password[0]}
          </p>
        )}
      </div>

      <SubmitButton />
    </form>
  );
}
