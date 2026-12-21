import { useLocalSearchParams, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import {
  EMPTY_AUTH_FORM,
  FIELDS_BY_MODE,
  MIN_PASSWORD_LENGTH,
  firstInvalidField,
  validateAuthForm,
  type AuthField,
  type AuthFormValues,
  type AuthMode,
} from '@/utils/auth-validation';

// One account screen, two modes. Signup asks for name, email, password and confirmation; sign-in
// asks for email and password only. Every input is controlled: what is on screen is `values`.
//
// A16 scope: a valid submission only shows a local message. Nothing is sent anywhere yet and the
// user is NOT signed in — connecting the form to Supabase Auth is A17.

const COPY: Record<AuthMode, { title: string; intro: string; submit: string; switchPrompt: string; switchAction: string }> = {
  signup: {
    title: 'Create your account',
    intro: 'One CampusStore account for your basket and profile. Browsing stays open to everyone.',
    submit: 'Create account',
    switchPrompt: 'Already have an account?',
    switchAction: 'Sign in',
  },
  signin: {
    title: 'Welcome back',
    intro: 'Sign in with the email and password you used to create your account.',
    submit: 'Sign in',
    switchPrompt: 'New to CampusStore?',
    switchAction: 'Create an account',
  },
};

export default function AccountFormScreen() {
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  // /signup?mode=signin opens straight in sign-in mode; anything else starts in signup mode.
  const { mode: modeParam } = useLocalSearchParams<{ mode?: string }>();

  const [mode, setMode] = useState<AuthMode>(modeParam === 'signin' ? 'signin' : 'signup');
  const [values, setValues] = useState<AuthFormValues>(EMPTY_AUTH_FORM);
  // Errors stay hidden until the first submit, then follow every keystroke so they clear as soon
  // as the field is fixed.
  const [showErrors, setShowErrors] = useState(false);
  // Local, non-sensitive feedback after a valid submit. Never contains the password.
  const [notice, setNotice] = useState<string | null>(null);

  const inputRefs = useRef<Partial<Record<AuthField, TextInputInstance | null>>>({});

  const errors = showErrors ? validateAuthForm(mode, values) : {};
  const errorCount = Object.keys(errors).length;
  const copy = COPY[mode];
  const fields = FIELDS_BY_MODE[mode];

  const setField = (field: AuthField) => (text: string) => {
    setValues((prev) => ({ ...prev, [field]: text }));
    setNotice(null); // the old "looks good" message no longer describes what is on screen
  };

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    setMode(next);
    // Never carry a typed password (or its errors) into the other mode. Name and email stay, so
    // a student who picked the wrong mode does not have to retype them.
    setValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setShowErrors(false);
    setNotice(null);
  };

  const focusNext = (field: AuthField) => {
    const next = fields[fields.indexOf(field) + 1];
    if (next) inputRefs.current[next]?.focus();
    else handleSubmit();
  };

  const handleSubmit = () => {
    const found = validateAuthForm(mode, values);
    const firstInvalid = firstInvalidField(mode, found);
    setShowErrors(true);
    if (firstInvalid) {
      setNotice(null);
      inputRefs.current[firstInvalid]?.focus(); // jump to the first field that needs fixing
      return;
    }
    // Valid, but deliberately not authenticated: nothing has been sent to a server.
    setNotice(
      mode === 'signup'
        ? 'Details look good. Account creation is not connected yet, so no account was created and you are not signed in.'
        : 'Details look good. Sign-in is not connected yet, so you are not signed in.'
    );
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/'); // opened directly (deep link / refresh): Back still leads somewhere
  };

  const fieldProps: Record<AuthField, { label: string; hint?: string } & TextInputProps> = {
    fullName: {
      label: 'Full name',
      placeholder: 'Asha Verma',
      autoCapitalize: 'words',
      autoComplete: 'name',
      textContentType: 'name',
    },
    email: {
      label: 'Email',
      placeholder: 'name@college.edu',
      keyboardType: 'email-address',
      inputMode: 'email',
      autoCapitalize: 'none',
      autoCorrect: false,
      autoComplete: 'email',
      textContentType: mode === 'signin' ? 'username' : 'emailAddress',
    },
    password: {
      label: 'Password',
      hint: mode === 'signup' ? `At least ${MIN_PASSWORD_LENGTH} characters.` : undefined,
      placeholder: mode === 'signup' ? 'Choose a password' : 'Your password',
      secureTextEntry: true,
      autoCapitalize: 'none',
      autoCorrect: false,
      autoComplete: mode === 'signup' ? 'new-password' : 'current-password',
      textContentType: mode === 'signup' ? 'newPassword' : 'password',
    },
    confirmPassword: {
      label: 'Confirm password',
      placeholder: 'Type it again',
      secureTextEntry: true,
      autoCapitalize: 'none',
      autoCorrect: false,
      autoComplete: 'new-password',
      textContentType: 'newPassword',
    },
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      {/* iOS: pad the content by the keyboard height (offset by the Stack header above it);
          Android resizes the window itself. The ScrollView then lets every field and the submit
          button be scrolled into view above the keyboard, even on a small phone. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={headerHeight}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive">
          <View style={styles.heading}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>CS</Text>
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {copy.title}
            </Text>
            <Text style={styles.intro}>{copy.intro}</Text>
          </View>

          {/* Mode switch */}
          <View style={styles.segment} accessibilityRole="tablist">
            {(['signup', 'signin'] as const).map((option) => {
              const selected = option === mode;
              return (
                <Pressable
                  key={option}
                  style={[styles.segmentButton, selected && styles.segmentButtonSelected]}
                  onPress={() => switchMode(option)}
                  accessibilityRole="tab"
                  aria-selected={selected}
                  accessibilityLabel={option === 'signup' ? 'Create account mode' : 'Sign in mode'}>
                  <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                    {option === 'signup' ? 'Create account' : 'Sign in'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.form}>
            {fields.map((field) => {
              const { label, hint, ...inputProps } = fieldProps[field];
              const error = errors[field];
              const isLast = field === fields[fields.length - 1];
              return (
                <View key={field} style={styles.field}>
                  <Text style={styles.label} nativeID={`${field}-label`}>
                    {label}
                  </Text>
                  <TextInput
                    ref={(node) => {
                      inputRefs.current[field] = node;
                    }}
                    style={[styles.input, error && styles.inputInvalid]}
                    value={values[field]}
                    onChangeText={setField(field)}
                    placeholderTextColor={Brand.textSubtle}
                    returnKeyType={isLast ? 'go' : 'next'}
                    submitBehavior={isLast ? 'blurAndSubmit' : 'submit'}
                    onSubmitEditing={() => focusNext(field)}
                    accessibilityLabel={label}
                    // the error (or the rule) is read after the label, so a screen reader user
                    // hears what is wrong without hunting for it
                    accessibilityHint={error ?? hint}
                    {...inputProps}
                  />
                  {error ? (
                    <Text style={styles.errorText} accessibilityRole="alert" accessibilityLiveRegion="polite">
                      {error}
                    </Text>
                  ) : hint ? (
                    <Text style={styles.hintText}>{hint}</Text>
                  ) : null}
                </View>
              );
            })}

            {errorCount > 0 ? (
              <Text style={styles.summaryError} accessibilityRole="alert" accessibilityLiveRegion="polite">
                {errorCount === 1 ? 'Fix the highlighted field to continue.' : `Fix the ${errorCount} highlighted fields to continue.`}
              </Text>
            ) : null}

            {notice ? (
              <View style={styles.notice} accessibilityRole="alert" accessibilityLiveRegion="polite">
                <Text style={styles.noticeTitle}>Not signed in</Text>
                <Text style={styles.noticeText}>{notice}</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [styles.submit, pressed && styles.submitPressed]}
              onPress={handleSubmit}
              accessibilityRole="button"
              accessibilityLabel={copy.submit}>
              <Text style={styles.submitText}>{copy.submit}</Text>
            </Pressable>

            <View style={styles.switchRow}>
              <Text style={styles.switchPrompt}>{copy.switchPrompt}</Text>
              <Pressable
                onPress={() => switchMode(mode === 'signup' ? 'signin' : 'signup')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={mode === 'signup' ? 'Switch to sign in' : 'Switch to create an account'}>
                <Text style={styles.switchAction}>{copy.switchAction}</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Back to shopping">
            <Text style={styles.backText}>← Back to shopping</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Brand.pageBackground },
  flex: { flex: 1 },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 20,
    width: '100%',
    maxWidth: 480, // keeps the form readable on tablets and wide browser windows
    alignSelf: 'center',
  },
  heading: { alignItems: 'center', gap: 8 },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Brand.orange,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: { fontSize: 20, fontWeight: '800', color: Brand.navy },
  title: { fontSize: 24, fontWeight: '800', color: Brand.textDark, textAlign: 'center' },
  intro: { fontSize: 15, lineHeight: 21, color: Brand.textMuted, textAlign: 'center' },

  segment: {
    flexDirection: 'row',
    backgroundColor: '#E6EAF2',
    borderRadius: 12,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentButtonSelected: {
    backgroundColor: Brand.card,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: { fontSize: 15, fontWeight: '600', color: Brand.textMuted },
  segmentTextSelected: { color: Brand.navy, fontWeight: '700' },

  form: {
    backgroundColor: Brand.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: 18,
    gap: 16,
  },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '700', color: Brand.textDark },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16, // 16+ stops iOS Safari from zooming into the field
    color: Brand.textDark,
    backgroundColor: '#FAFBFD',
  },
  inputInvalid: { borderColor: Brand.danger, borderWidth: 1.5, backgroundColor: '#FFF7F6' },
  hintText: { fontSize: 13, color: Brand.textMuted },
  errorText: { fontSize: 13, fontWeight: '600', color: Brand.danger },
  summaryError: { fontSize: 14, fontWeight: '600', color: Brand.danger, textAlign: 'center' },

  notice: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F5D48A',
    backgroundColor: '#FFF8E6',
    padding: 14,
    gap: 4,
  },
  noticeTitle: { fontSize: 15, fontWeight: '700', color: Brand.textDark },
  noticeText: { fontSize: 14, lineHeight: 20, color: Brand.textMuted },

  submit: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: Brand.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitPressed: { opacity: 0.85 },
  submitText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },

  switchRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 },
  switchPrompt: { fontSize: 14, color: Brand.textMuted },
  switchAction: { fontSize: 14, fontWeight: '700', color: Brand.navy, textDecorationLine: 'underline' },

  back: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  backPressed: { backgroundColor: '#E6EAF2' },
  backText: { fontSize: 15, fontWeight: '600', color: Brand.navy },
});
