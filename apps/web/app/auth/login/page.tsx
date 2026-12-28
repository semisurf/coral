import { FormField } from "@/components/common/form-field";
import { PasswordField } from "@/components/common/password-field";
import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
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
      <AuthForm submitLabel="Sign in">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          required
        />
        <p className="text-sm">
          <AuthLink href="/auth/forgot-password">Forgot password?</AuthLink>
        </p>
      </AuthForm>
    </AuthCard>
  );
}
