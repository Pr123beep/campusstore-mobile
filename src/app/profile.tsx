import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { supabase } from '@utils/supabase';

// TEMPORARY profile placeholder (A17). It only proves that a real session exists after signing in.
// A18 replaces it with the protected profile screen (name, email, member since, errors, retry).
export default function ProfileScreen() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    // No session (or no client) → this screen is not for you: back to the sign-in form.
    if (!supabase) {
      router.replace('/signup?mode=signin');
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (!isActive) return;
      if (data.session) setEmail(data.session.user.email ?? '');
      else router.replace('/signup?mode=signin');
    });
    return () => {
      isActive = false;
    };
  }, [router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      {email === null ? (
        <View style={styles.center} accessibilityLiveRegion="polite">
          <ActivityIndicator color={Brand.navy} />
          <Text style={styles.muted}>Checking your session…</Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.title} accessibilityRole="header">
            You’re signed in
          </Text>
          <Text style={styles.email}>{email}</Text>
          <Text style={styles.muted}>Your full profile page arrives in the next update.</Text>
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={() => router.dismissTo('/')}
            accessibilityRole="button"
            accessibilityLabel="Continue shopping">
            <Text style={styles.buttonText}>Continue shopping</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Brand.pageBackground, padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  card: {
    backgroundColor: Brand.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: 20,
    gap: 10,
    alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '800', color: Brand.textDark },
  email: { fontSize: 16, fontWeight: '600', color: Brand.navy },
  muted: { fontSize: 14, color: Brand.textMuted, textAlign: 'center' },
  button: {
    marginTop: 6,
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: Brand.navy,
    justifyContent: 'center',
  },
  buttonPressed: { opacity: 0.85 },
  buttonText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
