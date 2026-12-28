import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { emailLinkSchema } from "@/lib/auth/schemas";
import { startSession } from "@/lib/auth/start-session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/**
 * Where the password reset link leads. Supabase's own email templates bring a code,
 * and templates that link straight to this route bring a token hash.
 */
export async function GET(request: NextRequest) {
  const link = emailLinkSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!isSupabaseConfigured || !link.success)
    redirect("/auth/login?error=link");

  const supabase = await createClient();
  const { auth } = supabase;
  let isRecovery: boolean;
  let user: User | null;
  if ("code" in link.data) {
    const { data } = await auth.exchangeCodeForSession(link.data.code);
    isRecovery = "redirectType" in data && data.redirectType === "recovery";
    user = data.user;
  } else {
    const { data } = await auth.verifyOtp(link.data);
    isRecovery = link.data.type === "recovery";
    user = data.user;
  }

  if (!user) redirect("/auth/login?error=link");
  if (!isRecovery) {
    // The email is confirmed now. People sign in themselves after that.
    await auth.signOut({ scope: "local" });
    redirect("/auth/login?confirmed=1");
  }
  await startSession(supabase, user);
  redirect("/auth/reset-password");
}
