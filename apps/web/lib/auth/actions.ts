"use server";

import type { AuthError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAppUrl } from "@/lib/app-url";
import type { AuthFormState } from "@/lib/auth/form-state";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/auth/schemas";
import { PROFILE_COOKIE, SESSION_COOKIE } from "@/lib/auth/session";
import { startSession } from "@/lib/auth/start-session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const NOT_CONFIGURED = "Accounts aren't set up on this copy of Coral.";

const errorMessages: Readonly<Record<string, string>> = {
  invalid_credentials: "Wrong email or password.",
  email_not_confirmed:
    "Confirm your email first, using the link we sent when you signed up.",
  email_address_invalid: "That email address can't be used.",
  weak_password: "That password is too easy to guess. Try a longer one.",
  same_password: "Choose a password that's different from your current one.",
  signup_disabled: "New accounts are closed at the moment.",
  over_email_send_rate_limit:
    "Too many emails were sent. Wait a while, then try again.",
  over_request_rate_limit:
    "Too many tries. Wait a few minutes, then try again.",
};

function describeError({ code }: AuthError): string {
  return (
    errorMessages[code ?? ""] ?? "Something went wrong. Try again in a moment."
  );
}

/** Where a link in an email leads. Not read from the request, which can be faked. */
function emailLinkUrl(path: "/auth/login" | "/auth/confirm"): string {
  return new URL(path, getAppUrl()).href;
}

/** Checks a form. Gives the values, or what to show when they are not valid. */
function readForm<Values>(
  schema: z.ZodType<Values>,
  formData: FormData,
): { values: Values } | { state: AuthFormState } {
  const typedEmail = formData.get("email");
  const email = typeof typedEmail === "string" ? typedEmail : undefined;
  const isRemembered = formData.get("remember") === "on";
  if (!isSupabaseConfigured) {
    return { state: { email, isRemembered, error: NOT_CONFIGURED } };
  }

  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { values: result.data };
  return {
    state: {
      email,
      isRemembered,
      fieldErrors: z.flattenError(result.error).fieldErrors,
    },
  };
}

export async function signIn(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const form = readForm(signInSchema, formData);
  if ("state" in form) return form.state;

  const supabase = await createClient();
  const { email, password, remember } = form.values;
  const isRemembered = remember === "on";
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) return { email, isRemembered, error: describeError(error) };
  await startSession(supabase, data.user, isRemembered);
  redirect("/world");
}

export async function signUp(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const form = readForm(signUpSchema, formData);
  if ("state" in form) return form.state;

  const { email, password } = form.values;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: emailLinkUrl("/auth/login") },
  });
  // Which emails have an account stays private, so this gets the usual message.
  if (error && error.code !== "user_already_exists") {
    return { email, error: describeError(error) };
  }
  // There is a session already when the project doesn't ask to confirm emails.
  if (data.session) {
    await startSession(supabase, data.session.user);
    redirect("/world");
  }
  return {
    message: `Check ${email} for a link to confirm your account. Then sign in to open your world.`,
  };
}

export async function requestPasswordReset(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const form = readForm(forgotPasswordSchema, formData);
  if ("state" in form) return form.state;

  const { email } = form.values;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: emailLinkUrl("/auth/confirm"),
  });
  // Some errors only happen for emails with an account, so none are shown.
  if (error) console.error("Password reset email failed:", error.code);
  return {
    message: `If ${email} has an account, a link to set a new password is on its way. Open it in this browser.`,
  };
}

export async function resetPassword(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const form = readForm(resetPasswordSchema, formData);
  if ("state" in form) return form.state;

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser(form.values);
  if (error?.name === "AuthSessionMissingError") {
    return { error: "Your link has expired. Ask for a new one." };
  }
  if (error) return { error: describeError(error) };
  redirect("/world");
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    // Only this browser. Other devices stay signed in.
    await supabase.auth.signOut({ scope: "local" });
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
    cookieStore.delete(PROFILE_COOKIE);
  }
  redirect("/");
}
