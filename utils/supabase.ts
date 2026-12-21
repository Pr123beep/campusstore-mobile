import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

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

const isWeb = Platform.OS === 'web';

/**
 * The one shared Supabase client, or null when configuration is missing. Screens check for null
 * and show supabaseConfigError instead of crashing.
 *
 * Session persistence (A19):
 * - iOS / Android: the SDK saves its session (access + refresh token) through AsyncStorage, so a
 *   student stays signed in after the app is closed and reopened. Only the SDK writes it; the app
 *   never copies tokens or passwords anywhere else.
 * - Web: the SDK's built-in browser behaviour is kept (window.localStorage).
 * - autoRefreshToken renews the short-lived access token with the refresh token. On native the
 *   refresh loop is started / stopped with the app's foreground state in the root layout.
 */
export const supabase: SupabaseClient | null =
  supabaseConfigError === null
    ? createClient(supabaseUrl!, supabaseKey!, {
        auth: {
          storage: isWeb ? undefined : AsyncStorage,
          persistSession: true,
          autoRefreshToken: true,
          // only a browser can receive a session in its URL (magic links / OAuth redirects)
          detectSessionInUrl: isWeb,
          // React Native has no navigator.locks: serialise token refreshes inside this process
          ...(isWeb ? {} : { lock: processLock }),
        },
      })
    : null;
