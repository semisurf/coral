import type { CookieOptions } from "@supabase/ssr";
import { MAX_SESSION_SECONDS } from "@/lib/auth/session";

/** Supabase keeps its cookies for over a year. No sign-in lasts that long here. */
export function limitCookie(options: CookieOptions): CookieOptions {
  const { maxAge = MAX_SESSION_SECONDS } = options;
  return { ...options, maxAge: Math.min(maxAge, MAX_SESSION_SECONDS) };
}
