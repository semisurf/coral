import { z } from "zod";

/** Address of the route that keeps the worlds of signed-in players. */
export const WORLD_API = "/api/world";

/** Largest save the database accepts, in characters. */
export const MAX_SAVE_LENGTH = 262_144;

const revision = z.number().int().nonnegative();

/** Without an account, the world is kept in the browser instead. */
export const loadResponseSchema = z.discriminatedUnion("place", [
  z.object({ place: z.literal("browser") }),
  z.object({
    place: z.literal("account"),
    worldId: z.string(),
    /** 0 for a world that was never saved. */
    revision,
    save: z.unknown(),
  }),
]);
export type LoadResponse = z.infer<typeof loadResponseSchema>;

export const saveRequestSchema = z.object({
  worldId: z.string().regex(/^W[A-Z0-9]{9}$/),
  /** The revision this save continues from. */
  revision,
  save: z.unknown(),
});
export type SaveRequest = z.infer<typeof saveRequestSchema>;

export const saveResponseSchema = z.object({ revision });
