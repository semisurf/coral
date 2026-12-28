import { readSave, worldSaveSchema } from "@/game/save/world-save";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  MAX_SAVE_LENGTH,
  saveRequestSchema,
  type LoadResponse,
} from "@/lib/world/save-api";

const answer = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

/** The database script that creates the table has not run yet. */
const isTableMissing = (code?: string) =>
  code === "PGRST205" || code === "42P01";

/** Gives the saved world of the signed-in player. */
export async function GET() {
  const inBrowser: LoadResponse = { place: "browser" };
  if (!isSupabaseConfigured) return answer(inBrowser);
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getClaims();
  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Checking the session failed:", authError.code);
    return answer({}, authError.status === 0 ? 503 : 401);
  }
  if (!auth) return answer(inBrowser);

  const [profile, world] = await Promise.all([
    supabase
      .from("profiles")
      .select("world_id")
      .eq("id", auth.claims.sub)
      .maybeSingle(),
    // The database only shows people their own world.
    supabase.from("worlds").select("save, revision").maybeSingle(),
  ]);
  const error = profile.error ?? world.error;
  if (isTableMissing(profile.error?.code) || isTableMissing(world.error?.code))
    return answer(inBrowser);
  if (error) {
    console.error("Loading the world failed:", error.code);
    return answer({}, 503);
  }
  if (!profile.data) return answer(inBrowser);
  return answer({
    place: "account",
    worldId: profile.data.world_id,
    revision: world.data?.revision ?? 0,
    save: world.data?.save ?? null,
  } satisfies LoadResponse);
}

/** Saves the world of the signed-in player. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured) return answer({}, 404);
  const text = await request.text();
  if (text.length > MAX_SAVE_LENGTH) return answer({}, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return answer({}, 400);
  }
  const parsed = saveRequestSchema.safeParse(body);
  if (!parsed.success || !readSave(parsed.data.save)) return answer({}, 400);
  const { worldId, revision, save } = parsed.data;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return answer({}, 401);

  // The database checks that this world belongs to the player.
  const { data, error } = await supabase.rpc("save_world", {
    target_world_id: worldId,
    new_save: worldSaveSchema.parse(save),
    expected_revision: revision,
  });
  if (error) {
    console.error("Saving the world failed:", error.code);
    return answer({}, error.code === "42501" ? 403 : 503);
  }
  // Something else saved this world in the meantime.
  if (data === null) return answer({}, 409);
  return answer({ revision: data });
}
