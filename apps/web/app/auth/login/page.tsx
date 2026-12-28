import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";
import { signIn } from "@/lib/auth/actions";

export const metadata = { title: "Sign in" };

const LINK_FAILED =
  "That link didn't work. It may have expired or been opened in another browser. If you were confirming your email, try signing in.";

export default async function LoginPage({
  searchParams,
}: PageProps<"/auth/login">) {
  const { error } = await searchParams;

  return (
    <AuthCard
      title="Sign in"
      description="Welcome back to Coral."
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
        notice={error === "link" ? LINK_FAILED : undefined}
      >
        <p className="text-sm">
          <AuthLink href="/auth/forgot-password">Forgot password?</AuthLink>
        </p>
      </AuthForm>
    </AuthCard>
  );
}
