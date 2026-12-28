import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

const publicId = z.string().regex(/^[A-Z0-9]{10}$/);

const profileRowSchema = z.object({ user_id: publicId, world_id: publicId });

const cachedProfileSchema = z.object({
  /** The account these IDs belong to. */
  id: z.string(),
  userId: publicId,
  worldId: publicId,
});
export type Profile = z.infer<typeof cachedProfileSchema>;

/** Reads the IDs that the database gave to an account. */
export async function fetchProfile(
  supabase: SupabaseClient,
  id: string,
): Promise<Profile | undefined> {
  const { data, error } = await supabase
    .from("profiles")
    .select("user_id, world_id")
    .eq("id", id)
    .maybeSingle();
  if (error) console.error("Reading the profile failed:", error.code);
  const row = profileRowSchema.safeParse(data);
  if (!row.success) return undefined;
  return { id, userId: row.data.user_id, worldId: row.data.world_id };
}

/** Reads the IDs kept in a cookie, if they belong to this account. */
export function parseCachedProfile(
  value: string | undefined,
  id: string,
): Profile | undefined {
  try {
    const profile = cachedProfileSchema.safeParse(JSON.parse(value ?? ""));
    return profile.data?.id === id ? profile.data : undefined;
  } catch {
    return undefined;
  }
}
