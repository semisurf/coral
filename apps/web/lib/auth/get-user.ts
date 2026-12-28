import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user, from a token whose signature was checked. */
export async function getUser(): Promise<{ email?: string } | undefined> {
  if (!isSupabaseConfigured) return undefined;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data ? { email: data.claims.email } : undefined;
}
