// Plain-Node tests for the pure cart operations (Node 22.6+ strips the TypeScript types).
// Run: npm run test:cart
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addProduct, countOf } from '../src/context/cart-operations.ts';

// Products shaped exactly like the normalised Supabase rows (string ids, number prices).
const notebook50 = { id: '27', name: 'Spiral Notebook', image: 'x', category_id: '14', quantity: 'A5 · 100 pages', price: 50 };
const notebook85 = { id: '1', name: 'Spiral Notebook', image: 'x', category_id: '1', quantity: 'A4 · 172 pages', price: 85 };

test('starts empty: count of anything is 0', () => {
  assert.equal(countOf([], '27'), 0);
});

test('adding a ₹50 notebook twice gives ONE row with count 2', () => {
  const once = addProduct([], notebook50);
  const twice = addProduct(once, notebook50);
  assert.equal(twice.length, 1);
  assert.equal(twice[0].count, 2);
  assert.equal(countOf(twice, '27'), 2);
});

test('same display name, different id → two independent rows', () => {
  const items = addProduct(addProduct(addProduct([], notebook50), notebook85), notebook50);
  assert.equal(items.length, 2);
  assert.equal(countOf(items, '27'), 2);
  assert.equal(countOf(items, '1'), 1);
});

test('add never mutates the previous array or its rows', () => {
  const before = addProduct([], notebook50);
  const frozen = Object.freeze(before.map((row) => Object.freeze({ ...row })));
  const after = addProduct(frozen, notebook50); // would throw on mutation of frozen objects
  assert.notEqual(after, frozen);
  assert.equal(frozen[0].count, 1);
  assert.equal(after[0].count, 2);
});

test('package quantity is not the cart count', () => {
  const items = addProduct([], notebook50);
  assert.equal(items[0].product.quantity, 'A5 · 100 pages');
  assert.equal(items[0].count, 1);
});
