// Plain-Node tests for the pure cart operations (Node 22.6+ strips the TypeScript types).
// Run: npm run test:cart
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addProduct, cartTotals, countOf, decrementProduct, refreshProducts, removeProduct } from '../src/context/cart-operations.ts';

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

// ---------------- A12: decrement ----------------
test('ADD → 1 → plus → 2 → minus → 1 → minus → row removed (ADD again)', () => {
  let items = addProduct([], notebook50);
  assert.equal(countOf(items, '27'), 1);
  items = addProduct(items, notebook50);
  assert.equal(countOf(items, '27'), 2);
  items = decrementProduct(items, '27');
  assert.equal(countOf(items, '27'), 1);
  items = decrementProduct(items, '27');
  assert.equal(countOf(items, '27'), 0);
  assert.equal(items.length, 0, 'a row reaching 0 is filtered out, not kept as a zero row');
});

test('decrementing an unknown id is a no-op: same array, other rows unchanged', () => {
  const items = addProduct(addProduct(addProduct([], notebook50), notebook50), notebook85);
  const after = decrementProduct(items, '999');
  assert.equal(after, items, 'same reference, so React skips the re-render');
  assert.deepEqual(after.map((r) => [r.product.id, r.count]), [['27', 2], ['1', 1]]);
});

test('decrement only touches its own row and never mutates', () => {
  const items = Object.freeze(addProduct(addProduct(addProduct([], notebook50), notebook50), notebook85).map((r) => Object.freeze({ ...r })));
  const after = decrementProduct(items, '27');
  assert.deepEqual(after.map((r) => [r.product.id, r.count]), [['27', 1], ['1', 1]]);
  assert.equal(items[0].count, 2);
  assert.equal(after[1], items[1], 'untouched rows are reused as-is');
});

test('functional updates: five queued plus taps after ADD give 6', () => {
  // Same as React running five queued `prev => addProduct(prev, p)` updaters in a row.
  const updaters = Array.from({ length: 5 }, () => (prev) => addProduct(prev, notebook50));
  const final = updaters.reduce((state, update) => update(state), addProduct([], notebook50));
  assert.equal(countOf(final, '27'), 6);
  assert.equal(final.length, 1);
});

// ---------------- A13: derived totals ----------------
const pen30 = { id: '28', name: 'Ball Pen', image: 'x', category_id: '14', quantity: 'Single pen', price: 30 };

test('two ₹50 notebooks + one ₹30 pen → 3 items, ₹130.00 (2 rows)', () => {
  const items = addProduct(addProduct(addProduct([], notebook50), notebook50), pen30);
  assert.deepEqual(cartTotals(items), { totalItems: 3, totalAmount: 130 });
  assert.equal(items.length, 2);
  assert.equal(cartTotals(items).totalAmount.toFixed(2), '130.00');
});

test('decrease the notebook once → 2 items, ₹80.00', () => {
  const items = decrementProduct(addProduct(addProduct(addProduct([], notebook50), notebook50), pen30), '27');
  assert.deepEqual(cartTotals(items), { totalItems: 2, totalAmount: 80 });
});

test('remove every unit → totals 0 (the bar hides at totalItems 0)', () => {
  let items = addProduct(addProduct([], notebook50), pen30);
  items = decrementProduct(decrementProduct(items, '27'), '28');
  assert.deepEqual(cartTotals(items), { totalItems: 0, totalAmount: 0 });
  assert.deepEqual(cartTotals([]), { totalItems: 0, totalAmount: 0 });
});

// ---------------- A14: remove / cart screen numbers ----------------
const book80 = { id: '30', name: 'Lab Record Book', image: 'x', category_id: '14', quantity: 'A4', price: 80 };
const eraser25 = { id: '29', name: 'Eraser', image: 'x', category_id: '14', quantity: 'Pack of 2', price: 25 };
const basket = () => [book80, book80, eraser25, eraser25, eraser25].reduce(addProduct, []);

test('₹80 × 2 and ₹25 × 3 → 5 units, 2 rows, ₹235.00', () => {
  const items = basket();
  assert.equal(items.length, 2);
  assert.deepEqual(cartTotals(items), { totalItems: 5, totalAmount: 235 });
});

test('remove the ₹80 row → ₹75.00 remains, the eraser row untouched', () => {
  const items = basket();
  const after = removeProduct(items, '30');
  assert.deepEqual(cartTotals(after), { totalItems: 3, totalAmount: 75 });
  assert.equal(after.length, 1);
  assert.equal(after[0], items[1], 'the other row is the same object, not rebuilt');
});

test('remove with an unknown id changes nothing (same array)', () => {
  const items = basket();
  assert.equal(removeProduct(items, '999'), items);
});

// ---------------- A15: keep cart snapshots in step with the catalogue ----------------
test('a price changed in the database reaches the cart row; the count stays', () => {
  const items = [eraser25, eraser25, eraser25, book80].reduce(addProduct, []);
  const after = refreshProducts(items, [{ ...eraser25, price: 27 }]);
  assert.equal(after.find((r) => r.product.id === '29').product.price, 27);
  assert.equal(countOf(after, '29'), 3);
  assert.equal(after[1], items[1], 'rows for other products are untouched');
  assert.deepEqual(cartTotals(after), { totalItems: 4, totalAmount: 27 * 3 + 80 });
});

test('nothing changed → the same array (no re-render, no loop)', () => {
  const items = [eraser25, book80].reduce(addProduct, []);
  assert.equal(refreshProducts(items, [eraser25, book80, pen30]), items);
  assert.equal(refreshProducts(items, []), items);
});
