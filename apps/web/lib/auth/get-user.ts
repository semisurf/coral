import { cache } from "react";
import { cookies } from "next/headers";
import { fetchProfile, parseCachedProfile } from "@/lib/auth/profile";
import { PROFILE_COOKIE } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

interface SignedInUser {
  email?: string;
  /** Missing until the database script that creates the IDs has run. */
  userId?: string;
  worldId?: string;
}

/**
 * The signed-in user, from a token whose signature was checked. Runs once per
 * request. The IDs come from a cookie the visitor can edit, so they are only
 * for showing. Ask the database before relying on them.
 */
export const getUser = cache(async (): Promise<SignedInUser | undefined> => {
  if (!isSupabaseConfigured) return undefined;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return undefined;

  const { sub, email } = data.claims;
  const cached = (await cookies()).get(PROFILE_COOKIE)?.value;
  const profile =
    parseCachedProfile(cached, sub) ?? (await fetchProfile(supabase, sub));
  return { email, userId: profile?.userId, worldId: profile?.worldId };
});
