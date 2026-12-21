// Plain-Node tests for the account form rules (A16). Boundary cases for every field, both modes.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EMPTY_AUTH_FORM,
  MIN_PASSWORD_LENGTH,
  firstInvalidField,
  isReasonableEmail,
  toAuthPayload,
  validateAuthForm,
} from '../src/utils/auth-validation.ts';

const validSignup = {
  fullName: 'Asha Verma',
  email: 'asha@college.edu',
  password: 'campus123',
  confirmPassword: 'campus123',
};
const validSignin = { ...EMPTY_AUTH_FORM, email: 'asha@college.edu', password: 'x' };

test('a complete signup form and a complete sign-in form are valid', () => {
  assert.deepEqual(validateAuthForm('signup', validSignup), {});
  assert.deepEqual(validateAuthForm('signin', validSignin), {});
});

test('blank submissions are blocked in both modes', () => {
  assert.deepEqual(Object.keys(validateAuthForm('signup', EMPTY_AUTH_FORM)), [
    'fullName',
    'email',
    'password',
    'confirmPassword',
  ]);
  assert.deepEqual(Object.keys(validateAuthForm('signin', EMPTY_AUTH_FORM)), ['email', 'password']);
});

test('whitespace-only name and email count as blank', () => {
  const errors = validateAuthForm('signup', { ...validSignup, fullName: '   ', email: ' \t ' });
  assert.equal(errors.fullName, 'Enter your full name.');
  assert.equal(errors.email, 'Enter your email address.');
});

test('malformed emails are blocked, reasonable ones pass', () => {
  for (const bad of ['asha', 'asha@', '@college.edu', 'asha@college', 'asha@college.e', 'as ha@college.edu', 'asha@@college.edu', 'asha@college..edu', 'asha@.edu']) {
    assert.equal(isReasonableEmail(bad), false, bad);
    assert.match(validateAuthForm('signin', { ...validSignin, email: bad }).email ?? '', /valid email/, bad);
  }
  for (const good of ['asha@college.edu', 'a.verma+books@mail.college.ac.in', 'A@B.CO']) {
    assert.equal(isReasonableEmail(good), true, good);
  }
});

test('email is checked after trimming, so surrounding spaces are fine', () => {
  assert.deepEqual(validateAuthForm('signin', { ...validSignin, email: '  asha@college.edu  ' }), {});
});

test('signup password: 7 characters is too short, exactly 8 passes', () => {
  assert.equal(MIN_PASSWORD_LENGTH, 8);
  const seven = validateAuthForm('signup', { ...validSignup, password: 'abcdefg', confirmPassword: 'abcdefg' });
  assert.equal(seven.password, 'Use at least 8 characters.');
  const eight = validateAuthForm('signup', { ...validSignup, password: 'abcdefgh', confirmPassword: 'abcdefgh' });
  assert.equal(eight.password, undefined);
});

test('password length is never measured after trimming', () => {
  // 6 letters + 2 spaces = 8 characters as typed: allowed, and kept as typed.
  const padded = '  abcdef';
  assert.deepEqual(validateAuthForm('signup', { ...validSignup, password: padded, confirmPassword: padded }), {});
  // 7 letters + 1 trailing space would be 7 if trimmed; it is 8 as typed.
  const trailing = 'abcdefg ';
  assert.deepEqual(validateAuthForm('signup', { ...validSignup, password: trailing, confirmPassword: trailing }), {});
});

test('an emoji counts as one character', () => {
  const sevenWithEmoji = 'abcdef🔒'; // 7 visible characters, String.length 8
  assert.equal(sevenWithEmoji.length, 8);
  const errors = validateAuthForm('signup', { ...validSignup, password: sevenWithEmoji, confirmPassword: sevenWithEmoji });
  assert.equal(errors.password, 'Use at least 8 characters.');
});

test('confirmation must match exactly: case and trailing spaces matter', () => {
  assert.equal(validateAuthForm('signup', { ...validSignup, confirmPassword: 'Campus123' }).confirmPassword, 'Passwords do not match.');
  assert.equal(validateAuthForm('signup', { ...validSignup, confirmPassword: 'campus123 ' }).confirmPassword, 'Passwords do not match.');
  assert.equal(validateAuthForm('signup', { ...validSignup, confirmPassword: '' }).confirmPassword, 'Re-enter your password to confirm it.');
});

test('sign-in never asks for a name or a confirmation, and has no length rule', () => {
  const errors = validateAuthForm('signin', { ...EMPTY_AUTH_FORM, email: 'asha@college.edu', password: 'short' });
  assert.deepEqual(errors, {});
  // values left over from signup mode are ignored
  const leftovers = validateAuthForm('signin', { ...validSignup, confirmPassword: 'different' });
  assert.deepEqual(leftovers, {});
});

test('the first invalid field follows screen order', () => {
  assert.equal(firstInvalidField('signup', validateAuthForm('signup', EMPTY_AUTH_FORM)), 'fullName');
  assert.equal(firstInvalidField('signup', validateAuthForm('signup', { ...validSignup, confirmPassword: 'nope1234' })), 'confirmPassword');
  assert.equal(firstInvalidField('signin', validateAuthForm('signin', { ...validSignin, password: '' })), 'password');
  assert.equal(firstInvalidField('signin', {}), null);
});

test('payload trims name and email but never the password', () => {
  const payload = toAuthPayload('signup', { ...validSignup, fullName: '  Asha Verma ', email: ' asha@college.edu ', password: ' pass word ', confirmPassword: ' pass word ' });
  assert.deepEqual(payload, { mode: 'signup', fullName: 'Asha Verma', email: 'asha@college.edu', password: ' pass word ' });
  // sign-in sends no name even if one was typed in signup mode
  assert.deepEqual(toAuthPayload('signin', { ...validSignup, email: ' asha@college.edu' }), {
    mode: 'signin',
    email: 'asha@college.edu',
    password: 'campus123',
  });
});
