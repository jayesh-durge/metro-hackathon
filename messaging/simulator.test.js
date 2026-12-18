const test = require('node:test');
const assert = require('node:assert/strict');
const { businesses } = require('../db/seed');
const { simulateReplies } = require('./simulator');

const suppliers = businesses.filter((business) => business.type !== 'factory');

test('replays the same positive and negative replies for an inventory-backed bearing request', () => {
  const input = {
    request: { normalizedPart: '6205 2rs bearing for line 1' },
    suppliers: suppliers.slice(0, 3)
  };
  const first = simulateReplies(input);
  const second = simulateReplies(input);

  assert.deepEqual(first, second);
  assert.deepEqual(first, [
    { supplierId: 'supplier-1', hasPart: true, price: 460, etaMinutes: 23 },
    { supplierId: 'supplier-2', hasPart: false, price: null, etaMinutes: null },
    { supplierId: 'supplier-3', hasPart: false, price: null, etaMinutes: null }
  ]);
});

test('matches fixtures using the request part text and returns profile-adjusted stock details', () => {
  const replies = simulateReplies({
    request: { partText: 'Urgent need for SPA-1120 belt' },
    suppliers: [suppliers.find((supplier) => supplier.id === 'supplier-4')]
  });

  assert.deepEqual(replies, [
    { supplierId: 'supplier-4', hasPart: true, price: 755, etaMinutes: 32 }
  ]);
});

test('returns a deterministic no-stock reply for a part absent from the fixture', () => {
  const replies = simulateReplies({
    request: { normalizedPart: 'pneumatic regulator 1 4 inch' },
    suppliers: [suppliers[0]]
  });

  assert.deepEqual(replies, [
    { supplierId: 'supplier-1', hasPart: false, price: null, etaMinutes: null }
  ]);
});

test('rejects invalid requests and supplier IDs instead of fabricating replies', () => {
  assert.throws(() => simulateReplies(), /request must be a request object/);
  assert.throws(() => simulateReplies({ request: {} }), /request must include/);
  assert.throws(() => simulateReplies({
    request: { normalizedPart: 'bearing 6205' },
    suppliers: [{ id: 'unknown-supplier' }]
  }), /Unknown supplier ID/);
});
