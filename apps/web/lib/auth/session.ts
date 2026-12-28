import { getAppUrl } from "@/lib/app-url";

/**
 * How long people stay signed in. The session cookie holds when that ends:
 * a month after signing in with "Remember me", or else a day after the last
 * visit. Without a valid one, the proxy signs the visitor out.
 */
export const SESSION_COOKIE = "coral-session";
/** Keeps the IDs of the signed-in user, which never change. */
export const PROFILE_COOKIE = "coral-profile";

const DAY = 24 * 60 * 60;
export const MAX_SESSION_SECONDS = 30 * DAY;
/** A daily session is not renewed again within this time. */
const RENEW_AFTER = 5 * 60;

const nowInSeconds = () => Math.floor(Date.now() / 1000);

export const cookieOptions = (maxAge: number) => ({
  path: "/",
  httpOnly: true,
  sameSite: "lax" as const,
  secure: getAppUrl().startsWith("https://"),
  maxAge,
});

export function createSession(isRemembered: boolean) {
  const maxAge = isRemembered ? MAX_SESSION_SECONDS : DAY;
  const kind = isRemembered ? "month" : "day";
  return { value: `${kind}.${nowInSeconds() + maxAge}`, maxAge };
}

export function checkSession(value = ""): "ended" | "renew" | "active" {
  const [, kind, end] = /^(day|month)\.(\d+)$/.exec(value) ?? [];
  const secondsLeft = Number(end ?? 0) - nowInSeconds();
  if (secondsLeft <= 0) return "ended";
  return kind === "day" && secondsLeft < DAY - RENEW_AFTER ? "renew" : "active";
}
