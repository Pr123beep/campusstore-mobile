// Validation for the account form (A16). Pure functions only: no React and no network, so the
// rules can be unit-tested with plain Node and reused by the screen.
//
// Valid form conditions, written down before the code:
//   Sign up  — full name (trimmed) is not empty
//            — email (trimmed) is not empty and looks like name@domain.tld
//            — password is not empty and has at least 8 characters (counted as typed, never trimmed)
//            — confirm password is not empty and is exactly equal to password
//   Sign in  — email (trimmed) is not empty and looks like name@domain.tld
//            — password is not empty (no length rule: an existing account may predate the rule)
//            — full name and confirm password are not part of the form at all

export type AuthMode = 'signup' | 'signin';

export type AuthFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthField = keyof AuthFormValues;

/** One message per invalid field; a field that is valid has no key. */
export type AuthFormErrors = Partial<Record<AuthField, string>>;

export const MIN_PASSWORD_LENGTH = 8;

/** Fields shown in each mode, in the order they appear on screen. */
export const FIELDS_BY_MODE: Record<AuthMode, readonly AuthField[]> = {
  signup: ['fullName', 'email', 'password', 'confirmPassword'],
  signin: ['email', 'password'],
};

export const EMPTY_AUTH_FORM: AuthFormValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

// "Reasonable", not RFC 5322: one @, something before it, a dot in the domain, a 2+ letter ending
// and no spaces. The auth server is still the final judge of whether the address is real.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

export function isReasonableEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}

/** Characters as the user sees them, so an emoji counts once (String.length would count it twice). */
export function passwordLength(password: string): number {
  return Array.from(password).length;
}

export function validateAuthForm(mode: AuthMode, values: AuthFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  // Passwords are checked exactly as typed: never trimmed, never changed.
  const { password, confirmPassword } = values;

  if (mode === 'signup' && fullName.length === 0) {
    errors.fullName = 'Enter your full name.';
  }

  if (email.length === 0) {
    errors.email = 'Enter your email address.';
  } else if (!isReasonableEmail(email)) {
    errors.email = 'Enter a valid email address, like name@college.edu.';
  }

  if (password.length === 0) {
    errors.password = 'Enter your password.';
  } else if (mode === 'signup' && passwordLength(password) < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (mode === 'signup') {
    if (confirmPassword.length === 0) {
      errors.confirmPassword = 'Re-enter your password to confirm it.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return errors;
}

/** The first invalid field in screen order, so the screen can move focus to it. */
export function firstInvalidField(mode: AuthMode, errors: AuthFormErrors): AuthField | null {
  return FIELDS_BY_MODE[mode].find((field) => errors[field] !== undefined) ?? null;
}

/**
 * What is actually submitted: name and email trimmed, the password untouched. Sign-in sends no
 * name, so a name typed earlier in signup mode is never sent by mistake.
 */
export function toAuthPayload(mode: AuthMode, values: AuthFormValues) {
  return mode === 'signup'
    ? { mode, fullName: values.fullName.trim(), email: values.email.trim(), password: values.password }
    : { mode, email: values.email.trim(), password: values.password };
}
