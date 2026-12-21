import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Public values only. Expo inlines EXPO_PUBLIC_* variables from .env at build time, so they end up
// inside the app bundle: that is fine for the project URL and the publishable key, and is exactly
// why a secret / service-role key must never be put here.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

function findConfigError(): string | null {
  if (!supabaseUrl || !supabaseKey) {
    return 'Supabase is not configured. Copy .env.example to .env, fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.';
  }
  if (supabaseKey.startsWith('sb_secret_')) {
    return 'EXPO_PUBLIC_SUPABASE_KEY is a secret key. Use the publishable key (sb_publishable_…) in the app.';
  }
  // https everywhere, except a local development stack (`npx supabase start`) on this machine.
  if (!/^https:\/\/.+/.test(supabaseUrl) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(supabaseUrl)) {
    return 'EXPO_PUBLIC_SUPABASE_URL must be your project URL, e.g. https://<project-ref>.supabase.co';
  }
  return null;
}

/** A readable reason when the client could not be created, otherwise null. */
export const supabaseConfigError = findConfigError();

/**
 * The one shared Supabase client, or null when configuration is missing. Screens check for null
 * and show supabaseConfigError instead of crashing.
 */
export const supabase: SupabaseClient | null =
  supabaseConfigError === null ? createClient(supabaseUrl!, supabaseKey!) : null;
