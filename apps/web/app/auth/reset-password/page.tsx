import { redirect } from "next/navigation";
import { AuthCard } from "@/components/pages/auth/auth-card";
import { AuthForm } from "@/components/pages/auth/auth-form";
import { AuthLink } from "@/components/pages/auth/auth-link";
import { resetPassword } from "@/lib/auth/actions";
import { getUser } from "@/lib/auth/get-user";

export const metadata = { title: "Set a new password" };

export default async function ResetPasswordPage() {
  if (!(await getUser())) redirect("/auth/forgot-password");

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
      <AuthForm
        action={resetPassword}
        submitLabel="Save password"
        password="new"
      />
    </AuthCard>
  );
}
