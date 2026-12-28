import { PasswordField } from "@/components/common/password-field";
import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";

export const metadata = { title: "Set a new password" };

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Set a new password"
      description="Choose a new password for your account."
      footer={
        <>
          <AuthLink href="/auth/login">Back to sign in</AuthLink>
        </>
      }
    >
      <AuthForm submitLabel="Save password">
        <PasswordField
          label="New password"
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
