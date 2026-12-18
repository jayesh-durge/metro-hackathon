const test = require('node:test');
const assert = require('node:assert/strict');
const { extractWithProvider } = require('../providers/aiProvider');
const { extractPartRequest } = require('../intake');

const env = { PARTS_AI_URL: 'https://example.invalid/chat', PARTS_AI_KEY: 'test', PARTS_AI_MODEL: 'test' };
const input = 'Need Acme relay AX-42';
const reply = content => async () => ({ ok: true, json: async () => ({ choices: [{ message: { content } }] }) });

test('offline, failed and malformed responses preserve the local result', async () => {
  const local = extractPartRequest(input);
  let called = false;
  assert.deepEqual(await extractWithProvider(input, {}, () => { called = true; }), local);
  assert.equal(called, false);
  for (const send of [async () => { throw Error('offline'); }, async () => ({ ok: false }), reply('invalid')]) {
    assert.deepEqual(await extractWithProvider(input, env, send), local);
  }
});

test('keeps only grounded suggestions for review', async () => {
  const result = await extractWithProvider(input, env, reply('{"partNumber":"AX-42","brand":"Invented"}'));
  assert.deepEqual(result.suggestions, { partNumber: 'AX-42' });
  assert.equal(result.needsClarification, true);
});
