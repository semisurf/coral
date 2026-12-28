import { FormField } from "@/components/common/form-field";
import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot password"
      description="Enter your email to get a link for setting a new password."
      footer={
        <>
          <AuthLink href="/auth/login">Back to sign in</AuthLink>
        </>
      }
    >
      <AuthForm submitLabel="Send reset link">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </AuthForm>
    </AuthCard>
  );
}
