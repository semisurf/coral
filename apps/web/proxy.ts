import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/middleware";

/** Keeps the session of signed-in visitors fresh. */
export async function proxy(request: NextRequest) {
  return isSupabaseConfigured ? updateSession(request) : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|assets/|favicon.ico).*)"],
};
