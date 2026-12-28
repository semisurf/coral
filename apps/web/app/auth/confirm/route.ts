import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { emailLinkSchema } from "@/lib/auth/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/**
 * Where the links in emails lead. Supabase's own email templates bring a code,
 * and templates that link straight to this route bring a token hash.
 */
export async function GET(request: NextRequest) {
  const link = emailLinkSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!isSupabaseConfigured || !link.success)
    redirect("/auth/login?error=link");

  const { auth } = await createClient();
  let isRecovery: boolean;
  let hasFailed: boolean;
  if ("code" in link.data) {
    const { data, error } = await auth.exchangeCodeForSession(link.data.code);
    isRecovery = "redirectType" in data && data.redirectType === "recovery";
    hasFailed = error !== null;
  } else {
    const { error } = await auth.verifyOtp(link.data);
    isRecovery = link.data.type === "recovery";
    hasFailed = error !== null;
  }

  if (hasFailed) redirect("/auth/login?error=link");
  redirect(isRecovery ? "/auth/reset-password" : "/");
}
