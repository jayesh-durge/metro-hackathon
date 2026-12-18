const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { createApp } = require('../server');
const { createClock } = require('../../matching/policy');

async function startTestServer(overrides = {}) {
  const clock = overrides.clock || createClock({ nowFn: () => 1_700_000_000_000 });
  const app = createApp({ clock, ...overrides });
  await new Promise((resolve) => app.server.listen(0, resolve));
  const { port } = app.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return { app, clock, baseUrl };
}

async function stopTestServer(app) {
  await new Promise((resolve) => app.server.close(resolve));
}

async function requestJson(baseUrl, path, options = {}) {
  const res = await fetch(baseUrl + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, headers: res.headers, body };
}

describe('PartsSOS HTTP API', () => {
  let ctx;

  beforeEach(async () => {
    ctx = await startTestServer();
  });

  afterEach(async () => {
    await stopTestServer(ctx.app);
  });

  it('serves health, businesses, static index, and JSON 404 for unknown API routes', async () => {
    const health = await requestJson(ctx.baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.deepEqual(health.body, { ok: true, service: 'partssos-demo' });

    const businesses = await requestJson(ctx.baseUrl, '/api/businesses');
    assert.equal(businesses.status, 200);
    assert.ok(Array.isArray(businesses.body) && businesses.body.length >= 4);
    const catalog = await requestJson(ctx.baseUrl, '/api/catalog');
    assert.equal(catalog.status, 200);
    assert.equal(catalog.body.parts.length, 8);
    for (const part of catalog.body.parts) {
      assert.ok(part.supplier.distanceKm > 0);
      const result = await requestJson(ctx.baseUrl, '/api/requests', {
        method: 'POST', body: JSON.stringify({ message: part.partName, simulateReplies: true, radiusKm: 60 }),
      });
      assert.equal(result.body.responses.find(r => r.hasPart)?.supplierId, part.supplier.id);
    }

    const unknownApi = await requestJson(ctx.baseUrl, '/api/nonexistent');
    assert.equal(unknownApi.status, 404);
    assert.equal(typeof unknownApi.body.error, 'string');

    const homeRes = await fetch(ctx.baseUrl + '/');
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.headers.get('content-type'), /text\/html/);
  });

  it('creates a request with extracted part info and ranked suppliers', async () => {
    const res = await requestJson(ctx.baseUrl, '/api/requests', {
      method: 'POST',
      body: JSON.stringify({
        message: 'Need an urgent SKF 6205 bearing',
        businessId: 'factory-1',
        radiusKm: 15,
      }),
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.id, 'req-1');
    assert.equal(res.body.urgency, 'urgent');
    assert.equal(res.body.normalizedPart, '6205');
    assert.equal(res.body.status, 'searching');
    assert.equal(res.body.radiusKm, 15);
    assert.deepEqual(
      res.body.suppliers.map((s) => s.id),
      ['supplier-2', 'supplier-4', 'supplier-1', 'supplier-5', 'supplier-7', 'supplier-8']
    );
  });

  it('rejects invalid request creation payloads without corrupting state', async () => {
    const invalidPayloads = [
      { message: '   ' },
      { message: 123 },
      { message: '6205 bearing', radiusKm: -5 },
      { message: '6205 bearing', radiusKm: 0 },
      { message: '6205 bearing', radiusKm: '15' },
      { message: '6205 bearing', radiusKm: 999 },
      { message: '6205 bearing', businessId: '' },
    ];

    for (const payload of invalidPayloads) {
      const res = await requestJson(ctx.baseUrl, '/api/requests', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 400);
    }

    const unknownBiz = await requestJson(ctx.baseUrl, '/api/requests', {
      method: 'POST',
      body: JSON.stringify({ message: '6205 bearing', businessId: 'factory-999' }),
    });
    assert.equal(unknownBiz.status, 404);

    const malformedJson = await fetch(ctx.baseUrl + '/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert.equal(malformedJson.status, 400);

    const list = await requestJson(ctx.baseUrl, '/api/requests');
    assert.equal(list.status, 200);
    assert.equal(list.body.length, 0);
  });

  it('validates supplier responses, handles duplicates/conflicts, and enforces confirmation lifecycle', async () => {
    const created = await requestJson(ctx.baseUrl, '/api/requests', {
      method: 'POST',
      body: JSON.stringify({ message: 'Need urgent 6205 bearing', radiusKm: 15 }),
    });
    const reqId = created.body.id;

    // Invalid response payloads
    const badPrice = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1', hasPart: true, price: -10, etaMinutes: 30 }),
    });
    assert.equal(badPrice.status, 400);

    const badEta = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1', hasPart: true, price: 450, etaMinutes: 0 }),
    });
    assert.equal(badEta.status, 400);

    const badHasPart = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1', hasPart: 'yes' }),
    });
    assert.equal(badHasPart.status, 400);

    const outsideRadius = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-3', hasPart: true, price: 400, etaMinutes: 45 }),
    });
    assert.equal(outsideRadius.status, 400);

    // Negative response (with null price & etaMinutes as sent by web/app.js)
    const noRes = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-2', hasPart: false, price: null, etaMinutes: null }),
    });
    assert.equal(noRes.status, 200);
    assert.equal(noRes.body.status, 'searching');

    // Cannot confirm a supplier that replied No
    const confirmNo = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-2' }),
    });
    assert.equal(confirmNo.status, 409);

    // Positive response from supplier-1
    const yesRes = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1', hasPart: true, price: 450, etaMinutes: 30 }),
    });
    assert.equal(yesRes.status, 200);
    assert.equal(yesRes.body.status, 'matched');

    // Identical duplicate is idempotent
    const dupRes = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1', hasPart: true, price: 450, etaMinutes: 30 }),
    });
    assert.equal(dupRes.status, 200);
    assert.equal(dupRes.body.responses.length, 2);

    // Conflicting duplicate returns 409
    const conflictRes = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1', hasPart: true, price: 500, etaMinutes: 30 }),
    });
    assert.equal(conflictRes.status, 409);

    // Confirm supplier-1
    const confirmed = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1' }),
    });
    assert.equal(confirmed.status, 200);
    assert.equal(confirmed.body.status, 'confirmed');
    assert.equal(confirmed.body.confirmedSupplierId, 'supplier-1');

    // Reconfirming same supplier is idempotent
    const reconfirm = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-1' }),
    });
    assert.equal(reconfirm.status, 200);

    // Confirming another supplier returns 409
    const confirmOther = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-2' }),
    });
    assert.equal(confirmOther.status, 409);

    // New responses after confirmation are rejected with 409
    const lateRes = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-2', hasPart: true, price: 300, etaMinutes: 20 }),
    });
    assert.equal(lateRes.status, 409);
  });

  it('expands radius after simulated timeout when all initial suppliers say No', async () => {
    const created = await requestJson(ctx.baseUrl, '/api/requests', {
      method: 'POST',
      body: JSON.stringify({ message: 'Need 6205 bearing', radiusKm: 15 }),
    });
    const reqId = created.body.id;

    for (const supplier of created.body.suppliers) {
      const reply = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
        method: 'POST', body: JSON.stringify({ supplierId: supplier.id, hasPart: false }),
      });
      assert.equal(reply.body.status, 'searching');
    }

    // Advance simulated clock by 10 minutes
    ctx.clock.advanceBy(10 * 60 * 1000);

    const expandedList = await requestJson(ctx.baseUrl, '/api/requests');
    assert.equal(expandedList.status, 200);
    const expanded = expandedList.body[0];
    assert.equal(expanded.radiusKm, 30);
    assert.deepEqual(
      expanded.suppliers.map((s) => s.id),
      [...created.body.suppliers.map(s => s.id), 'supplier-3', 'supplier-6']
    );
    assert.equal(expanded.responses.length, created.body.suppliers.length);

    // Newly discovered supplier-3 can now reply Yes and be confirmed
    const s3Yes = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-3', hasPart: true, price: 420, etaMinutes: 40 }),
    });
    assert.equal(s3Yes.status, 200);
    assert.equal(s3Yes.body.status, 'matched');

    const confirmed = await requestJson(ctx.baseUrl, `/api/requests/${reqId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ supplierId: 'supplier-3' }),
    });
    assert.equal(confirmed.status, 200);
    assert.equal(confirmed.body.status, 'confirmed');
    assert.equal(confirmed.body.confirmedSupplierId, 'supplier-3');
  });

  it('previews without sending, then quotes only stocked parts and confirms the supplier', async () => {
    const post = (path, body) => requestJson(ctx.baseUrl, '/api/requests' + path, {
      method: 'POST', body: JSON.stringify(body),
    });
    const message = 'Need SPA-1120 belt in 30 minutes';
    const preview = await post('/preview', { message });
    assert.equal(preview.body.urgency, 'urgent');
    assert.equal(ctx.app.requestService.listRequests().length, 0);
    const { body } = await post('', { message, simulateReplies: true });
    assert.equal(body.status, 'matched');
    assert.equal(body.responses.length, body.suppliers.length);
    const positives = body.responses.filter(r => r.hasPart);
    assert.deepEqual(positives.map(r => [r.supplierId, r.price, r.etaMinutes]), [['supplier-4', 755, 32]]);
    const confirmed = await post('/' + body.id + '/confirm', { supplierId: 'supplier-4' });
    assert.equal(confirmed.body.status, 'confirmed');
  });

  it('checks newly reachable stock once and keeps earlier replies', async () => {
    const { body } = await requestJson(ctx.baseUrl, '/api/requests', {
      method: 'POST', body: JSON.stringify({ message: 'B-68 V-belt', simulateReplies: true }),
    });
    assert.equal(body.status, 'searching');
    assert.equal(body.responses.length, 6);
    ctx.clock.advanceBy(600000);
    for (let i = 0; i < 2; i++) {
      const [expanded] = (await requestJson(ctx.baseUrl, '/api/requests')).body;
      assert.equal(expanded.status, 'matched');
      assert.equal(expanded.responses.length, 8);
      assert.deepEqual(expanded.responses.slice(0, 6), body.responses);
      assert.equal(expanded.responses.find(r => r.hasPart).supplierId, 'supplier-3');
    }
  });
});
