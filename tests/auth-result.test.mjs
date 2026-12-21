// Plain-Node tests for interpreting Supabase Auth responses (A17).
// The objects below have the same shape supabase-js returns; no real tokens are used.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NETWORK_ERROR_MESSAGE, describeAuthError, interpretAuthResult } from '../src/utils/auth-result.ts';

const user = { id: 'user-1' };
const session = { access_token: 'test-access-token' };

test('a response with a real session is signed in (both modes)', () => {
  assert.deepEqual(interpretAuthResult('signup', { data: { user, session }, error: null }), { kind: 'signed-in' });
  assert.deepEqual(interpretAuthResult('signin', { data: { user, session }, error: null }), { kind: 'signed-in' });
});

test('signup that returns a user but no session needs confirmation — it is NOT signed in', () => {
  assert.deepEqual(interpretAuthResult('signup', { data: { user, session: null }, error: null }), { kind: 'needs-confirmation' });
});

test('an empty or malformed session never counts', () => {
  for (const s of [null, undefined, {}, { access_token: '' }, { access_token: 42 }]) {
    const outcome = interpretAuthResult('signin', { data: { user, session: s }, error: null });
    assert.equal(outcome.kind, 'error', JSON.stringify(s));
  }
  assert.equal(interpretAuthResult('signin', { data: null, error: null }).kind, 'error');
  assert.equal(interpretAuthResult('signup', { data: { user: null, session: null }, error: null }).kind, 'error');
});

test('an error always wins, even if data is present', () => {
  const outcome = interpretAuthResult('signin', { data: { user, session }, error: { code: 'invalid_credentials', status: 400 } });
  assert.deepEqual(outcome, { kind: 'error', message: 'Email or password is incorrect.' });
});

test('wrong password does not say which half was wrong', () => {
  assert.equal(describeAuthError({ name: 'AuthApiError', status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' }, 'signin'), 'Email or password is incorrect.');
  // older servers without a code
  assert.equal(describeAuthError({ status: 400, message: 'Invalid login credentials' }, 'signin'), 'Email or password is incorrect.');
});

test('network failures get one concise message', () => {
  assert.equal(describeAuthError({ name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }, 'signin'), NETWORK_ERROR_MESSAGE);
  assert.equal(describeAuthError(new TypeError('Network request failed'), 'signup'), NETWORK_ERROR_MESSAGE);
  assert.equal(describeAuthError({ message: 'Load failed' }, 'signup'), NETWORK_ERROR_MESSAGE);
});

test('known server codes map to short, specific messages', () => {
  assert.match(describeAuthError({ code: 'user_already_exists', status: 422 }, 'signup'), /already exists/);
  assert.match(describeAuthError({ code: 'email_not_confirmed', status: 400 }, 'signin'), /hasn’t been confirmed/);
  assert.match(describeAuthError({ code: 'weak_password', status: 422 }, 'signup'), /too weak/);
  assert.match(describeAuthError({ code: 'over_request_rate_limit', status: 429 }, 'signin'), /Too many attempts/);
  assert.match(describeAuthError({ status: 503, message: 'upstream' }, 'signin'), /having trouble/);
});

test('unknown errors fall back to a generic message that never echoes server text', () => {
  const msg = describeAuthError({ status: 400, code: 'something_new', message: 'internal detail password=hunter2' }, 'signin');
  assert.equal(msg, 'Couldn’t sign you in. Please try again.');
  assert.doesNotMatch(msg, /hunter2/);
});
