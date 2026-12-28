/** What an auth form shows after it was sent. */
export interface AuthFormState {
  /** The email that was typed, so it stays in the form after an error. */
  email?: string;
  fieldErrors?: { email?: string[]; password?: string[] };
  error?: string;
  /** Set when the form is done and nothing is left to fill in. */
  message?: string;
}

export type AuthAction = (
  state: AuthFormState,
  formData: FormData,
) => Promise<AuthFormState>;
