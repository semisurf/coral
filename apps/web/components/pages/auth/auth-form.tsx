"use client";

import { useActionState, type ReactNode } from "react";
import { FormField } from "@/components/common/form-field";
import { PasswordField } from "@/components/common/password-field";
import { Button } from "@/components/ui/button";
import type { AuthAction } from "@/lib/auth/form-state";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/schemas";

interface AuthFormProps {
  action: AuthAction;
  submitLabel: string;
  hasEmail?: boolean;
  hasRememberMe?: boolean;
  /** Which password to ask for, if any. */
  password?: "current" | "new";
  /** Shown above the form until it is sent. */
  notice?: string;
  children?: ReactNode;
}

/** The fields, messages and submit button of an auth page. */
export function AuthForm({
  action,
  submitLabel,
  hasEmail = false,
  hasRememberMe = false,
  password,
  notice,
  children,
}: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    error: notice,
  });

  if (state.message) return <p role="status">{state.message}</p>;

  return (
    <form action={formAction} className="grid gap-5">
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {hasEmail && (
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          error={state.fieldErrors?.email?.[0]}
          required
        />
      )}
      {password && (
        <PasswordField
          label="Password"
          name="password"
          autoComplete={`${password}-password`}
          hint={
            password === "new"
              ? `At least ${MIN_PASSWORD_LENGTH} characters.`
              : undefined
          }
          minLength={password === "new" ? MIN_PASSWORD_LENGTH : undefined}
          error={state.fieldErrors?.password?.[0]}
          required
        />
      )}
      {hasRememberMe && (
        <label className="flex w-fit items-center gap-2 text-sm">
          <input
            // Forms reset after they are sent, so this starts again from the state.
            key={String(state.isRemembered)}
            type="checkbox"
            name="remember"
            defaultChecked={state.isRemembered}
            className="size-4 accent-primary"
          />
          Remember me for a month
        </label>
      )}
      {children}
      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? "One moment…" : submitLabel}
      </Button>
    </form>
  );
}
