import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 8;
/** Supabase hashes passwords with bcrypt, which reads no more than 72 bytes. */
const MAX_PASSWORD_BYTES = 72;

const email = z.string().trim().pipe(z.email("Enter a valid email address."));

const newPassword = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
  .refine(
    (password) =>
      new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES,
    "Use a shorter password.",
  );

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
  /** Browsers only send a checkbox when it is ticked. */
  remember: z.literal("on").optional(),
});
export const signUpSchema = z.object({ email, password: newPassword });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ password: newPassword });

/** What the confirm route gets from a link in an email. */
export const emailLinkSchema = z.union([
  z.object({ code: z.string().min(1) }),
  z.object({
    token_hash: z.string().min(1),
    type: z.enum(["email", "recovery"]),
  }),
]);
