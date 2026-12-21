import { useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { classifyUserError, toProfileView, type ProfileView } from '@/utils/profile';
import { supabase, supabaseConfigError } from '@utils/supabase';

// Protected profile (A18). Shows the signed-in student as the AUTH SERVER confirms them, never values
// remembered from the signup form.
//
//   1. getSession()  — is there a stored session at all? No → replace('/signup'). Nothing private
//                      is rendered while checking: only a neutral spinner.
//   2. getUser()     — sends the access token to Supabase Auth, which validates it and returns the
//                      current user record. Only that response fills the screen.
//
// This route guard is user experience only. What data a user may read or write is enforced by the
// database (RLS), and user_metadata.full_name is display text the user controls — never a permission.

type ProfileState =
  | { status: 'checking' }
  | { status: 'ready'; profile: ProfileView }
  | { status: 'no-client'; message: string }
  | { status: 'network' }
  | { status: 'invalid-session' }
  | { status: 'error' };

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ProfileState>(() =>
    supabase ? { status: 'checking' } : { status: 'no-client', message: supabaseConfigError ?? '' }
  );
  // Bumped by Retry: runs the whole check again from step 1.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    // Cleared by the effect cleanup: an answer that arrives after the user left this screen (or
    // after a newer attempt started) must not update it or navigate anywhere.
    let isActive = true;

    const fail = async (error: unknown) => {
      const kind = classifyUserError(error as { name?: string; message?: string; status?: number; code?: string });
      if (kind === 'invalid-session') {
        // The stored session is dead (expired, revoked, tampered with, or the user was deleted).
        // Remove it locally so nothing else treats this device as signed in.
        await client.auth.signOut({ scope: 'local' }).catch(() => {});
      }
      if (!isActive) return;
      setState({ status: kind === 'network' ? 'network' : kind === 'invalid-session' ? 'invalid-session' : 'error' });
    };

    async function checkAccount() {
      try {
        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        if (!isActive) return;
        if (sessionError) return fail(sessionError);
        if (!sessionData.session) {
          router.replace('/signup'); // guest: the account entry leads to the form instead
          return;
        }
        const { data, error } = await client.auth.getUser();
        if (!isActive) return;
        if (error || !data.user) return fail(error);
        setState({ status: 'ready', profile: toProfileView(data.user) });
      } catch (err) {
        if (isActive) await fail(err);
      }
    }

    checkAccount();
    return () => {
      isActive = false;
    };
  }, [attempt, router]);

  const retry = () => {
    setState({ status: 'checking' }); // drop whatever was on screen before trying again
    setAttempt((n) => n + 1);
  };
  const goHome = () => router.dismissTo('/');

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {state.status === 'checking' ? (
          <View style={styles.stateBox} accessibilityLiveRegion="polite">
            <ActivityIndicator color={Brand.navy} />
            <Text style={styles.stateText}>Checking your account…</Text>
          </View>
        ) : state.status === 'ready' ? (
          <ProfileCard profile={state.profile} onHome={goHome} />
        ) : state.status === 'no-client' ? (
          <StateMessage title="Accounts are unavailable" text={state.message}>
            <ActionButton label="Back to Home" onPress={goHome} />
          </StateMessage>
        ) : state.status === 'network' ? (
          <StateMessage
            title="Couldn’t load your profile"
            text="The account server can’t be reached. Check your connection, then try again.">
            <ActionButton label="Retry" accessibilityLabel="Retry loading your profile" onPress={retry} />
            <ActionButton label="Back to Home" variant="secondary" onPress={goHome} />
          </StateMessage>
        ) : state.status === 'invalid-session' ? (
          <StateMessage title="Your session has ended" text="For your security, please sign in again to see your profile.">
            <ActionButton label="Sign in" accessibilityLabel="Sign in again" onPress={() => router.replace('/signup?mode=signin')} />
            <ActionButton label="Back to Home" variant="secondary" onPress={goHome} />
          </StateMessage>
        ) : (
          <StateMessage title="Something went wrong" text="Your profile couldn’t be loaded. Please try again.">
            <ActionButton label="Retry" accessibilityLabel="Retry loading your profile" onPress={retry} />
            <ActionButton label="Back to Home" variant="secondary" onPress={goHome} />
          </StateMessage>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileCard({ profile, onHome }: { profile: ProfileView; onHome: () => void }) {
  return (
    <View style={styles.card}>
      {/* Initials avatar: decorative, the name below says the same thing */}
      <View style={styles.avatar} aria-hidden>
        <Text style={styles.avatarText}>{profile.initials}</Text>
      </View>
      <Text style={styles.name} accessibilityRole="header">
        {profile.displayName}
      </Text>
      {!profile.hasName ? <Text style={styles.muted}>No name saved for this account</Text> : null}

      <View style={styles.rows}>
        <InfoRow label="Email" value={profile.email} />
        <InfoRow label="Member since" value={profile.memberSince ?? 'Not available'} />
      </View>

      <ActionButton label="Continue shopping" onPress={onHome} />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function StateMessage({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <View style={[styles.stateBox, styles.errorBox]} accessibilityLiveRegion="polite">
      <Text style={styles.stateTitle} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.stateText}>{text}</Text>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  variant = 'primary',
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  accessibilityLabel?: string;
}) {
  const secondary = variant === 'secondary';
  return (
    <Pressable
      style={({ pressed }) => [styles.button, secondary && styles.buttonSecondary, pressed && styles.buttonPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}>
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Brand.pageBackground },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  card: {
    backgroundColor: Brand.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: 20,
    gap: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Brand.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 30, fontWeight: '800', color: Brand.orange },
  name: { fontSize: 22, fontWeight: '800', color: Brand.textDark, textAlign: 'center' },
  muted: { fontSize: 13, color: Brand.textMuted, textAlign: 'center' },
  rows: {
    alignSelf: 'stretch',
    borderTopWidth: 1,
    borderColor: Brand.border,
    marginTop: 4,
    paddingTop: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: Brand.border,
  },
  rowLabel: { fontSize: 14, color: Brand.textMuted },
  rowValue: { flexShrink: 1, fontSize: 14, fontWeight: '600', color: Brand.textDark, textAlign: 'right' },
  stateBox: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: Brand.card,
    alignItems: 'center',
    gap: 10,
  },
  errorBox: { borderColor: '#F3C1BC', backgroundColor: '#FFF5F4' },
  stateTitle: { fontSize: 17, fontWeight: '700', color: Brand.textDark, textAlign: 'center' },
  stateText: { fontSize: 14, lineHeight: 20, color: Brand.textMuted, textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: 10, marginTop: 4 },
  button: {
    alignSelf: 'stretch',
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: Brand.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Brand.border },
  buttonPressed: { opacity: 0.85 },
  buttonText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  buttonTextSecondary: { color: Brand.navy },
});
