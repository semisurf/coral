import type { TileBlocker } from "../world/navigation/find-path";

export type ActionError =
  | TileBlocker
  | "unknown-unit"
  | "off-map"
  | "unreachable"
  | "nothing-to-gather";

/** A refused action changes nothing in the world. */
export type ActionResult =
  { readonly ok: true } | { readonly ok: false; readonly error: ActionError };
