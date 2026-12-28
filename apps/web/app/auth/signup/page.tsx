import { FormField } from "@/components/common/form-field";
import { PasswordField } from "@/components/common/password-field";
import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";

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
      <AuthForm submitLabel="Create account">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <PasswordField
          label="Password"
          hint="At least 8 characters."
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </AuthForm>
    </AuthCard>
  );
}
