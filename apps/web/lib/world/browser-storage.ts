import { z } from "zod";

const keptSchema = z.object({
  revision: z.number().int().nonnegative(),
  save: z.unknown(),
});
export type KeptWorld = z.infer<typeof keptSchema>;

/** Where the world of someone without an account is kept. */
export const GUEST_KEY = "coral-world";

/** Where a save waits until the account has it. */
export const waitingKey = (worldId: string) => `coral-world-${worldId}`;

/** Gives undefined when there is nothing, or the browser blocks storage. */
export function readKept(key: string): KeptWorld | undefined {
  try {
    const value = localStorage.getItem(key);
    return value ? keptSchema.safeParse(JSON.parse(value)).data : undefined;
  } catch {
    return undefined;
  }
}

/** Tells whether the browser kept it. Storage can be full or blocked. */
export function keep(key: string, world: KeptWorld): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(world));
    return true;
  } catch {
    return false;
  }
}

export function forget(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage is blocked, so there is nothing to remove.
  }
}
