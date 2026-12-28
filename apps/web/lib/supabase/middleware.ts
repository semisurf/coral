import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  checkSession,
  cookieOptions,
  createSession,
  PROFILE_COOKIE,
  SESSION_COOKIE,
} from "@/lib/auth/session";
import { limitCookie } from "@/lib/supabase/limit-cookie";

/** Stops shared caches from storing a response that sets cookies. */
const PRIVATE = "private, no-store";

/** Removes every cookie of the session, also when Supabase can't be reached. */
function endSession(request: NextRequest): NextResponse {
  const names = request.cookies
    .getAll()
    .map(({ name }) => name)
    .filter(
      (name) =>
        /^sb-.+-auth-token(\.\d+)?$/.test(name) ||
        name === SESSION_COOKIE ||
        name === PROFILE_COOKIE,
    );
  names.forEach((name) => request.cookies.delete(name));
  const response = NextResponse.next({ request });
  // A form that is sent may be a new sign-in, which sets these cookies itself.
  if (request.method === "GET") {
    names.forEach((name) =>
      response.cookies.set(name, "", { path: "/", maxAge: 0 }),
    );
  }
  response.headers.set("Cache-Control", PRIVATE);
  return response;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, limitCookie(options)),
          );
          // Stops shared caches from storing a response that holds a session.
          Object.entries(headers).forEach(([name, value]) =>
            supabaseResponse.headers.set(name, value),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  // Signed-out visitors are not redirected, because Coral works without an account.
  const { data } = await supabase.auth.getClaims();

  if (data) {
    const session = checkSession(request.cookies.get(SESSION_COOKIE)?.value);
    if (session === "ended") {
      await supabase.auth.signOut({ scope: "local" });
      return endSession(request);
    }
    if (session === "renew" && request.method === "GET") {
      const { value, maxAge } = createSession(false);
      supabaseResponse.cookies.set(
        SESSION_COOKIE,
        value,
        cookieOptions(maxAge),
      );
      const profile = request.cookies.get(PROFILE_COOKIE);
      if (profile) {
        supabaseResponse.cookies.set(
          PROFILE_COOKIE,
          profile.value,
          cookieOptions(maxAge),
        );
      }
      supabaseResponse.headers.set("Cache-Control", PRIVATE);
    }
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}
