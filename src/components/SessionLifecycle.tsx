import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { useCart } from '@/context/CartContext';
import { supabase } from '@utils/supabase';

/**
 * App-wide session housekeeping (A19). Renders nothing; mounted once in the root layout, inside
 * CartProvider.
 *
 * 1. Native token refresh follows the app's foreground state. While the app is in the background
 *    the refresh timer is stopped (it cannot run reliably there anyway); when the student comes
 *    back, it restarts and renews an expired access token with the refresh token. On web the SDK
 *    manages this itself. The listener is removed on cleanup.
 * 2. Any sign-out — the Sign out button, a session that ended, or (web) another tab signing out —
 *    empties the in-memory basket, so the next person on this device starts with nothing.
 *
 * No tokens or passwords are read or stored here; the SDK alone owns the session.
 */
export default function SessionLifecycle() {
  const { clearCart } = useCart();

  useEffect(() => {
    if (!supabase || Platform.OS === 'web') return;
    const client = supabase;
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
    return () => {
      subscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // Keep this callback synchronous: calling other supabase.auth methods from inside it can
      // deadlock the SDK's session lock.
      if (event === 'SIGNED_OUT') clearCart();
    });
    return () => data.subscription.unsubscribe();
  }, [clearCart]);

  return null;
}
