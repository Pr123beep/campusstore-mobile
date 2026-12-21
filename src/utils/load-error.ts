// The sentence a shopper sees when a catalogue request fails (A20).
// Before this, Home and the category screen showed the raw error text, e.g. "TypeError: Failed to
// fetch" when offline, which tells a student nothing about what to do. Pure and unit-tested in
// tests/load-error.test.mjs.

/** The parts of a PostgrestError (or a thrown fetch error) that matter here. */
export type LoadErrorLike = {
  name?: string;
  message?: string;
  code?: string;
};

export const OFFLINE_MESSAGE = 'You seem to be offline. Check your connection, then try again.';
export const SERVER_MESSAGE = 'The store’s server didn’t answer properly. Please try again in a moment.';

/** True for the errors fetch produces when there is no connection (web, iOS/Android, Node). */
export function isNetworkFailure(error: LoadErrorLike | null | undefined): boolean {
  if (!error) return false;
  return /failed to fetch|network request failed|load failed|networkerror|fetch failed|internet connection/i.test(
    `${error.name ?? ''} ${error.message ?? ''}`
  );
}

/** A short, non-technical message for a failed catalogue request. Never echoes the raw error. */
export function describeLoadError(error: LoadErrorLike | null | undefined): string {
  return isNetworkFailure(error) ? OFFLINE_MESSAGE : SERVER_MESSAGE;
}
