// Plain-Node tests for money formatting (A15 fix: digit grouping for amounts of ₹1,000 and more).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatItemCount, formatPrice, formatUnitPrice } from '../src/utils/format.ts';

test('cart amounts: two decimals', () => {
  assert.equal(formatPrice(0), '₹0.00');
  assert.equal(formatPrice(130), '₹130.00');
  assert.equal(formatPrice(235), '₹235.00');
  assert.equal(formatPrice(12.5), '₹12.50');
});

test('amounts of ₹1,000 and more use Indian digit grouping', () => {
  assert.equal(formatPrice(999.99), '₹999.99');
  assert.equal(formatPrice(1478), '₹1,478.00'); // was "₹1478.00" before the fix
  assert.equal(formatPrice(12345.6), '₹12,345.60');
  assert.equal(formatPrice(123456.5), '₹1,23,456.50');
  assert.equal(formatPrice(10000000), '₹1,00,00,000.00');
});

test('floating-point sums still print cleanly', () => {
  assert.equal(formatPrice(19.99 * 3), '₹59.97');
  assert.equal(formatPrice(0.1 + 0.2), '₹0.30');
});

test('shelf prices stay short', () => {
  assert.equal(formatUnitPrice(30), '₹30');
  assert.equal(formatUnitPrice(1299), '₹1,299');
  assert.equal(formatUnitPrice(12.5), '₹12.50');
});

test('item counts', () => {
  assert.equal(formatItemCount(1), '1 item');
  assert.equal(formatItemCount(3), '3 items');
});
