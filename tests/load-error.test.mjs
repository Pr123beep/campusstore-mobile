// Plain-Node tests for the catalogue's failed-request message (A20).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { OFFLINE_MESSAGE, SERVER_MESSAGE, describeLoadError, isNetworkFailure } from '../src/utils/load-error.ts';

test('offline errors from every platform read as "offline", not as raw text', () => {
  const offline = [
    { message: 'TypeError: Failed to fetch' }, // Chrome / supabase-js on web
    { name: 'TypeError', message: 'Network request failed' }, // React Native
    { message: 'TypeError: Load failed' }, // Safari
    { message: 'NetworkError when attempting to fetch resource.' }, // Firefox
    { message: 'TypeError: fetch failed' }, // Node
    { message: 'The Internet connection appears to be offline.' }, // iOS URLSession
  ];
  for (const error of offline) {
    assert.equal(isNetworkFailure(error), true, error.message);
    assert.equal(describeLoadError(error), OFFLINE_MESSAGE);
  }
});

test('server / database errors get the server message and never echo the raw error', () => {
  const raw = { code: '42501', message: 'permission denied for table products' };
  assert.equal(describeLoadError(raw), SERVER_MESSAGE);
  assert.ok(!describeLoadError(raw).includes('permission denied'));
  assert.equal(describeLoadError({ code: 'PGRST301', message: 'JWT expired' }), SERVER_MESSAGE);
});

test('missing error objects are handled safely', () => {
  assert.equal(isNetworkFailure(null), false);
  assert.equal(describeLoadError(undefined), SERVER_MESSAGE);
  assert.equal(describeLoadError({}), SERVER_MESSAGE);
});
