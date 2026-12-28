import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { fetchProfile } from "@/lib/auth/profile";
import {
  cookieOptions,
  createSession,
  PROFILE_COOKIE,
  SESSION_COOKIE,
} from "@/lib/auth/session";

/** Sets how long a new sign-in lasts, and keeps the user's IDs at hand. */
export async function startSession(
  supabase: SupabaseClient,
  user: User,
  isRemembered = false,
): Promise<void> {
  const { value, maxAge } = createSession(isRemembered);
  const profile = await fetchProfile(supabase, user.id);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, value, cookieOptions(maxAge));
  if (profile) {
    cookieStore.set(
      PROFILE_COOKIE,
      JSON.stringify(profile),
      cookieOptions(maxAge),
    );
  }
}
