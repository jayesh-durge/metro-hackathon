const test = require('node:test');
const assert = require('node:assert/strict');
const { parseInventory } = require('../parsers/inventory');

test('reads reordered fields, quoted commas, zero stock and missing counts', () => {
  const [a, b, c] = parseInventory('Qty,Item,Company\n12,"6205, brg",SKF\n0,6206-ZZ bearing,FAG\n,24V sensor,Omron');
  assert.deepEqual([a.quantity, a.normalizedPart, a.brand, a.needsReview], [12, '6205', 'SKF', false]);
  assert.equal(b.quantity, 0);
  assert.equal(c.quantity, null);
  assert.ok(c.needsReview);
});

test('keeps unlabelled numbers as part codes and rejects invalid quantities', () => {
  const [a, b] = parseInventory('SKF 6205 qty 4\nFAG 6206');
  assert.equal(a.quantity, 4);
  assert.equal(b.quantity, null);
  assert.equal(b.partNumber, '6206');
  assert.ok(parseInventory('6205;-2;SKF')[0].needsReview);
  assert.deepEqual(parseInventory(''), []);
});
