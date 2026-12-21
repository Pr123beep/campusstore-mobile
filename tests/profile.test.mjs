// Plain-Node tests for the profile display helpers and error classification (A18).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NAME_FALLBACK, classifyUserError, formatMemberSince, initialsFrom, toProfileView } from '../src/utils/profile.ts';

test('a complete user shows name, email, initials and the creation date', () => {
  const view = toProfileView({
    email: 'asha@campusstore.test',
    created_at: '2026-12-21T09:15:00Z',
    user_metadata: { full_name: 'Asha Verma' },
  });
  assert.equal(view.displayName, 'Asha Verma');
  assert.equal(view.hasName, true);
  assert.equal(view.email, 'asha@campusstore.test');
  assert.equal(view.initials, 'AV');
  assert.equal(view.memberSince, formatMemberSince('2026-12-21T09:15:00Z'));
  assert.match(view.memberSince, /^\d{1,2} (Dec|Nov|Jan) 202[67]$/); // local time zone may shift the day
});

test('missing, blank or non-string full_name falls back safely', () => {
  for (const meta of [undefined, null, {}, { full_name: '' }, { full_name: '   ' }, { full_name: 42 }, { full_name: { first: 'x' } }]) {
    const view = toProfileView({ email: 'ravi@campusstore.test', created_at: '2026-12-21T00:00:00Z', user_metadata: meta });
    assert.equal(view.displayName, NAME_FALLBACK, JSON.stringify(meta));
    assert.equal(view.hasName, false);
    assert.equal(view.initials, 'R'); // from the email instead
  }
});

test('missing or broken dates give null instead of "Invalid Date"', () => {
  assert.equal(formatMemberSince(undefined), null);
  assert.equal(formatMemberSince(null), null);
  assert.equal(formatMemberSince(''), null);
  assert.equal(formatMemberSince('not-a-date'), null);
  assert.equal(toProfileView({ email: 'a@b.co' }).memberSince, null);
});

test('missing email still renders', () => {
  const view = toProfileView({ user_metadata: { full_name: 'Meera' } });
  assert.equal(view.email, 'No email on file');
  assert.equal(view.initials, 'M');
  assert.equal(toProfileView({}).initials, '?');
});

test('initials: extra spaces, middle names, lower case and non-Latin names', () => {
  assert.equal(initialsFrom('  asha   k   verma '), 'AV');
  assert.equal(initialsFrom('Madonna'), 'M');
  assert.equal(initialsFrom('Ünal Çelik'), 'ÜÇ');
  assert.equal(initialsFrom('अनु शर्मा'), 'अश');
  assert.equal(initialsFrom('', 'zoe@college.edu'), 'Z');
});

test('getUser errors: network → Retry, invalid session → Sign in again', () => {
  assert.equal(classifyUserError({ name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }), 'network');
  assert.equal(classifyUserError(new TypeError('Network request failed')), 'network');
  assert.equal(classifyUserError({ name: 'AuthApiError', status: 403, code: 'bad_jwt', message: 'invalid JWT' }), 'invalid-session');
  assert.equal(classifyUserError({ name: 'AuthApiError', status: 403, code: 'session_not_found' }), 'invalid-session');
  assert.equal(classifyUserError({ name: 'AuthApiError', status: 404, code: 'user_not_found' }), 'invalid-session');
  assert.equal(classifyUserError({ name: 'AuthSessionMissingError', status: 400, message: 'Auth session missing!' }), 'invalid-session');
  assert.equal(classifyUserError({ status: 401 }), 'invalid-session');
  assert.equal(classifyUserError({ status: 500, message: 'boom' }), 'unknown');
  assert.equal(classifyUserError(null), 'unknown');
});
