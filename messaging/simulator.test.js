const test = require('node:test');
const assert = require('node:assert/strict');
const { businesses } = require('../db/seed');
const { simulateReplies } = require('./simulator');
const { extractPartRequest } = require('../ai/intake');

test('each listed part matches its owner by name and inventory key', () => {
  for (const item of require('../db/stock.json')) {
    for (const message of [item.partName, item.normalizedPart]) {
      const replies = simulateReplies({ request: extractPartRequest(message) });
      assert.deepEqual(replies.filter(r => r.hasPart).map(r => r.supplierId), [item.supplierId], message);
    }
  }
});

test('does not substitute another suffix, invent stock or exceed quantity', () => {
  for (const message of ['6205 bearing', '6205-ZZ bearing', '6205-2RS-C3', '7 SKF 6205-2RS bearings', '1120']) {
    const replies = simulateReplies({ request: extractPartRequest(message) });
    assert.ok(replies.every(r => !r.hasPart && r.price === null && r.etaMinutes === null), message);
  }
});

const suppliers = businesses.filter((business) => business.type !== 'factory');

test('handles common belt request wording', () => {
  for (const message of ['Urgent: need a SPA-1120 belt', 'Need 2 SPA-1120 belts', 'Need 2 SPA-1120 V-belts', 'SPA-1120']) {
    const replies = simulateReplies({ request: extractPartRequest(message) });
    assert.equal(replies.find(r => r.hasPart)?.supplierId, 'supplier-4', message);
  }
});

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
