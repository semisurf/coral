/** What an auth form shows after it was sent. */
export interface AuthFormState {
  /** The email that was typed, so it stays in the form after an error. */
  email?: string;
  /** Whether "Remember me" was ticked, which is kept for the same reason. */
  isRemembered?: boolean;
  fieldErrors?: { email?: string[]; password?: string[] };
  error?: string;
  /** Set when the form is done and nothing is left to fill in. */
  message?: string;
}

export type AuthAction = (
  state: AuthFormState,
  formData: FormData,
) => Promise<AuthFormState>;
