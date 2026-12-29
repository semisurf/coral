export type ActionError =
  | "unknown-unit"
  | "off-map"
  | "occupied"
  | "unreachable"
  | "needs-boat"
  | "nothing-to-gather"
  | "nothing-to-build"
  | "cannot-afford"
  | "limit-reached"
  | "too-weak"
  | "needs-land"
  | "needs-port"
  | "blocks-port"
  | "not-yours"
  | "cannot-charge"
  | "cannot-build"
  | "cannot-work"
  | "cannot-sleep"
  | "cannot-trade"
  | "not-at-market";

/** A refused action changes nothing in the world. */
export type ActionResult =
  { readonly ok: true } | { readonly ok: false; readonly error: ActionError };
