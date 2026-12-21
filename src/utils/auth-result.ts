// Turning a Supabase Auth response into what the account screen should do (A17).
// Pure functions: they look only at the shape of { data, error }, never log anything, and never
// read or return tokens. Unit-tested in tests/auth-result.test.mjs.
import type { AuthMode } from './auth-validation';

/** The parts of an AuthError (or a thrown fetch error) the screen cares about. */
export type AuthErrorLike = {
  name?: string;
  message?: string;
  status?: number;
  code?: string;
};

/** The parts of signUp / signInWithPassword's `data` that decide the outcome. */
export type AuthResultLike = {
  data?: {
    user?: { id?: string } | null;
    session?: { access_token?: string } | null;
  } | null;
  error?: AuthErrorLike | null;
};

export type AuthOutcome =
  | { kind: 'signed-in' }
  // signUp created (or pretended to create) a user but returned no session: email confirmation is
  // on for the project. The user is NOT signed in and must not reach protected screens.
  | { kind: 'needs-confirmation' }
  | { kind: 'error'; message: string };

export const NETWORK_ERROR_MESSAGE = 'Couldn’t reach the account server. Check your connection and try again.';

const isNetworkError = (error: AuthErrorLike) =>
  error.name === 'AuthRetryableFetchError' ||
  error.name === 'TypeError' ||
  /failed to fetch|network request failed|load failed|networkerror|fetch failed/i.test(error.message ?? '');

/** A short message for the screen. Never echoes the password, never says which half was wrong. */
export function describeAuthError(error: AuthErrorLike | null | undefined, mode: AuthMode): string {
  if (!error) return mode === 'signup' ? 'Couldn’t create your account. Please try again.' : 'Couldn’t sign you in. Please try again.';
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();

  if (isNetworkError(error)) return NETWORK_ERROR_MESSAGE;
  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return 'Email or password is incorrect.';
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'This email address hasn’t been confirmed yet. Open the link in the confirmation email, then sign in.';
  }
  if (code === 'user_already_exists' || code === 'email_exists' || message.includes('already registered')) {
    return 'An account with this email already exists. Sign in instead.';
  }
  if (code === 'weak_password') return 'That password is too weak. Choose a longer or less common one.';
  if (code === 'email_address_invalid') return 'Enter a valid email address.';
  if (code === 'signup_disabled') return 'New accounts are switched off for this store right now.';
  if (code.startsWith('over_') || error.status === 429) return 'Too many attempts. Wait a minute and try again.';
  if ((error.status ?? 0) >= 500) return 'The account server is having trouble. Try again in a moment.';
  return mode === 'signup' ? 'Couldn’t create your account. Please try again.' : 'Couldn’t sign you in. Please try again.';
}

/**
 * Only a response that carries a real session counts as signed in. A user object alone is not
 * enough: with email confirmation on, signUp returns a user and `session: null`.
 */
export function interpretAuthResult(mode: AuthMode, result: AuthResultLike): AuthOutcome {
  if (result.error) return { kind: 'error', message: describeAuthError(result.error, mode) };
  const session = result.data?.session;
  if (session && typeof session.access_token === 'string' && session.access_token.length > 0) {
    return { kind: 'signed-in' };
  }
  if (mode === 'signup' && result.data?.user) return { kind: 'needs-confirmation' };
  // No error and no session (should not happen for sign-in): never treat it as success.
  return { kind: 'error', message: describeAuthError(null, mode) };
}
