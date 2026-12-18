const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { distanceKm, isValidLocation, rankSuppliers } = require('../rank');
const { evaluateSupplierStock, STOCK_STATUS } = require('../stockMatcher');
const { loadRadiusPolicy, createClock, applyRadiusExpansion } = require('../policy');

const ORIGIN = { lat: 21.108, lng: 79.001 };

describe('distanceKm and isValidLocation', () => {
  it('computes accurate Haversine distance in km', () => {
    const a = { lat: 21.108, lng: 79.001 };
    const b = { lat: 21.119, lng: 79.034 };
    const dist = distanceKm(a, b);
    assert.ok(typeof dist === 'number' && Number.isFinite(dist));
    assert.ok(dist > 3.0 && dist < 4.5, `Expected ~3.6 km, got ${dist}`);
  });

  it('returns 0 for identical coordinates and never returns NaN', () => {
    assert.equal(distanceKm(ORIGIN, ORIGIN), 0);
  });

  it('returns null safely for missing or invalid coordinates', () => {
    assert.equal(distanceKm(null, ORIGIN), null);
    assert.equal(distanceKm(ORIGIN, undefined), null);
    assert.equal(distanceKm(ORIGIN, { lat: 21.1 }), null);
    assert.equal(distanceKm(ORIGIN, { lat: NaN, lng: 79 }), null);
    assert.equal(distanceKm(ORIGIN, { lat: Infinity, lng: 79 }), null);
    assert.equal(distanceKm(ORIGIN, { lat: 95, lng: 79 }), null);
    assert.equal(distanceKm(ORIGIN, { lat: 21, lng: 185 }), null);
    assert.equal(isValidLocation({ lat: '21.1', lng: '79.0' }), false);
  });
});

describe('rankSuppliers', () => {
  it('throws 400 error on invalid origin coordinates', () => {
    assert.throws(
      () => rankSuppliers([], { lat: NaN, lng: 79 }, 15),
      (err) => err.statusCode === 400
    );
    assert.throws(
      () => rankSuppliers([], null, 15),
      (err) => err.statusCode === 400
    );
  });

  it('excludes suppliers with invalid/missing coordinates and filters by radius', () => {
    const suppliers = [
      { id: 's-near', name: 'Near', location: { lat: 21.119, lng: 79.034 } },
      { id: 's-far', name: 'Far', location: { lat: 20.941, lng: 79.003 } },
      { id: 's-missing', name: 'Missing', location: null },
      { id: 's-bad', name: 'Bad', location: { lat: NaN, lng: 79.0 } },
    ];

    const within15 = rankSuppliers(suppliers, ORIGIN, 15);
    assert.deepEqual(within15.map((s) => s.id), ['s-near']);
    assert.ok(typeof within15[0].distanceKm === 'number');

    const within30 = rankSuppliers(suppliers, ORIGIN, 30);
    assert.deepEqual(within30.map((s) => s.id), ['s-near', 's-far']);
  });

  it('sorts equal-distance suppliers deterministically by ID across repeated runs', () => {
    const sameLoc = { lat: 21.119, lng: 79.034 };
    const suppliers = [
      { id: 'supplier-c', name: 'C', location: sameLoc },
      { id: 'supplier-a', name: 'A', location: sameLoc },
      { id: 'supplier-b', name: 'B', location: sameLoc },
    ];

    const run1 = rankSuppliers(suppliers, ORIGIN, 15).map((s) => s.id);
    const run2 = rankSuppliers([...suppliers].reverse(), ORIGIN, 15).map((s) => s.id);
    assert.deepEqual(run1, ['supplier-a', 'supplier-b', 'supplier-c']);
    assert.deepEqual(run2, ['supplier-a', 'supplier-b', 'supplier-c']);
  });
});

describe('stockMatcher', () => {
  it('matches exact normalized part and never collapses distinct suffixes', () => {
    const supplier = {
      id: 's1',
      stock: ['SKF 6205-2RS', '6205-ZZ'],
    };

    assert.equal(evaluateSupplierStock(supplier, '6205 2rs').status, STOCK_STATUS.MATCH);
    assert.equal(evaluateSupplierStock(supplier, '6205 zz').status, STOCK_STATUS.MATCH);
    assert.equal(evaluateSupplierStock(supplier, '6205').status, STOCK_STATUS.NO_MATCH);
  });

  it('preserves unknown-stock suppliers while excluding known non-matching stock', () => {
    const suppliers = [
      { id: 's-unknown', location: { lat: 21.11, lng: 79.01 } },
      { id: 's-match', location: { lat: 21.11, lng: 79.01 }, stock: ['6205'] },
      { id: 's-nomatch', location: { lat: 21.11, lng: 79.01 }, stock: ['6205-2RS'] },
      { id: 's-outofstock', location: { lat: 21.11, lng: 79.01 }, stock: [{ part: '6205', qty: 0 }] },
    ];

    const ranked = rankSuppliers(suppliers, ORIGIN, 15, { normalizedPart: '6205' });
    assert.deepEqual(ranked.map((s) => s.id), ['s-match', 's-unknown']);
  });
});

describe('radius expansion policy and clock', () => {
  const suppliers = [
    { id: 'supplier-1', name: 'S1', location: { lat: 21.119, lng: 79.034 } },
    { id: 'supplier-2', name: 'S2', location: { lat: 21.095, lng: 78.987 } },
    { id: 'supplier-3', name: 'S3', location: { lat: 20.941, lng: 79.003 } },
  ];

  it('expands deterministically after timeout, preserves replies, and caps at maxRadiusKm', () => {
    let baseTime = 1_700_000_000_000;
    const clock = createClock({ nowFn: () => baseTime });
    const policy = loadRadiusPolicy({
      DEFAULT_RADIUS_KM: '15',
      RADIUS_EXPANSION_AFTER_MS: '600000',
      RADIUS_EXPANSION_STEP_KM: '15',
      MAX_RADIUS_KM: '45',
    });

    const req = {
      id: 'req-1',
      status: 'searching',
      createdAt: new Date(clock.baseNowMs()).toISOString(),
      radiusKm: 15,
      normalizedPart: '6205',
      suppliers: rankSuppliers(suppliers, ORIGIN, 15, { normalizedPart: '6205' }),
      responses: [{ supplierId: 'supplier-1', hasPart: false, price: null, etaMinutes: null }],
      expansionCount: 0,
    };

    // Before timeout: no expansion
    clock.advanceBy(599_999);
    assert.equal(applyRadiusExpansion(req, { suppliers, origin: ORIGIN, policy, nowMs: clock.nowMs() }), false);
    assert.equal(req.radiusKm, 15);
    assert.equal(req.suppliers.length, 2);

    // At timeout (10 min): expands to 30 km and adds supplier-3
    clock.advanceBy(1);
    assert.equal(applyRadiusExpansion(req, { suppliers, origin: ORIGIN, policy, nowMs: clock.nowMs() }), true);
    assert.equal(req.radiusKm, 30);
    assert.deepEqual(req.suppliers.map((s) => s.id), ['supplier-2', 'supplier-1', 'supplier-3']);
    assert.equal(req.responses.length, 1);

    // Repeated call at same timestamp: does not re-expand
    assert.equal(applyRadiusExpansion(req, { suppliers, origin: ORIGIN, policy, nowMs: clock.nowMs() }), false);
    assert.equal(req.radiusKm, 30);

    // Advance well past max radius: caps at 45 km
    clock.advanceBy(60 * 60 * 1000);
    assert.equal(applyRadiusExpansion(req, { suppliers, origin: ORIGIN, policy, nowMs: clock.nowMs() }), true);
    assert.equal(req.radiusKm, 45);
  });
});
