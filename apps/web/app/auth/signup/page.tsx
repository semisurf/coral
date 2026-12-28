import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";
import { signUp } from "@/lib/auth/actions";

export const metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <AuthCard
      title="Create an account"
      description="You can also play without one."
      footer={
        <>
          Already have an account?{" "}
          <AuthLink href="/auth/login">Sign in</AuthLink>
        </>
      }
    >
      <AuthForm
        action={signUp}
        submitLabel="Create account"
        hasEmail
        password="new"
      />
    </AuthCard>
  );
}
