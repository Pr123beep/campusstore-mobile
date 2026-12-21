// Display helpers for the profile screen (A18). Pure functions, unit-tested in tests/profile.test.mjs.
//
// Everything here is for DISPLAY only. user_metadata (full_name) is written by the user at signup and
// can be changed by them later, so it must never decide what someone is allowed to do. Access to
// data is decided by the database (RLS), and "is someone signed in" by the auth server (getUser).
import type { AuthErrorLike } from './auth-result';

/** The parts of a Supabase `User` the profile shows. */
export type ProfileUserLike = {
  email?: string | null;
  created_at?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

export type ProfileView = {
  /** The name to show: the saved full name, or a neutral fallback. */
  displayName: string;
  /** False when user_metadata.full_name was missing / blank / not a string. */
  hasName: boolean;
  email: string;
  initials: string;
  /** "21 Dec 2026", or null when the date is missing or unreadable. */
  memberSince: string | null;
};

export const NAME_FALLBACK = 'CampusStore student';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** First letter of the first and last word ("Asha K Verma" → "AV"); one word → one letter. */
export function initialsFrom(name: string | null | undefined, email?: string | null): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const first = (word: string) => Array.from(word)[0]?.toLocaleUpperCase() ?? '';
  if (words.length >= 2) return first(words[0]) + first(words[words.length - 1]);
  if (words.length === 1) return first(words[0]);
  const fromEmail = first((email ?? '').trim());
  return fromEmail || '?';
}

/** Day Mon Year without Intl, so iOS, Android and web print the same thing. */
export function formatMemberSince(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function toProfileView(user: ProfileUserLike): ProfileView {
  const raw = user.user_metadata?.full_name;
  const name = typeof raw === 'string' ? raw.trim() : '';
  const email = (user.email ?? '').trim();
  return {
    displayName: name || NAME_FALLBACK,
    hasName: name.length > 0,
    email: email || 'No email on file',
    initials: initialsFrom(name, email),
    memberSince: formatMemberSince(user.created_at),
  };
}

export type ProfileFailure = 'network' | 'invalid-session' | 'unknown';

/**
 * Why getUser() failed. A network problem is worth a Retry; an expired / revoked / tampered session
 * (or a deleted user) needs a fresh sign-in, and retrying it would never help.
 */
export function classifyUserError(error: AuthErrorLike | null | undefined): ProfileFailure {
  if (!error) return 'unknown';
  if (
    error.name === 'AuthRetryableFetchError' ||
    error.name === 'TypeError' ||
    /failed to fetch|network request failed|load failed|networkerror|fetch failed/i.test(error.message ?? '')
  ) {
    return 'network';
  }
  const code = error.code ?? '';
  if (
    error.name === 'AuthSessionMissingError' ||
    ['bad_jwt', 'session_not_found', 'session_expired', 'user_not_found', 'refresh_token_not_found', 'refresh_token_already_used'].includes(code) ||
    error.status === 401 ||
    error.status === 403
  ) {
    return 'invalid-session';
  }
  return 'unknown';
}
