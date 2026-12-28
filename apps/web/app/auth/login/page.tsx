import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";
import { signIn } from "@/lib/auth/actions";

export const metadata = { title: "Sign in" };

const LINK_FAILED =
  "That link didn't work. It may have expired, been used already or been opened in another browser. Try signing in, or ask for a new link.";

export default async function LoginPage({
  searchParams,
}: PageProps<"/auth/login">) {
  // Supabase adds a code when it sends people here from a confirmation email.
  const { code, confirmed, error } = await searchParams;
  const isConfirmed = Boolean(code ?? confirmed);

  return (
    <AuthCard
      title="Sign in"
      description={
        isConfirmed
          ? "Your email is confirmed. Sign in to open your world."
          : "Welcome back to Coral."
      }
      footer={
        <>
          New to Coral?{" "}
          <AuthLink href="/auth/signup">Create an account</AuthLink>
        </>
      }
    >
      <AuthForm
        action={signIn}
        submitLabel="Sign in"
        hasEmail
        hasRememberMe
        password="current"
        notice={error ? LINK_FAILED : undefined}
      >
        <p className="text-sm">
          <AuthLink href="/auth/forgot-password">Forgot password?</AuthLink>
        </p>
      </AuthForm>
    </AuthCard>
  );
}
