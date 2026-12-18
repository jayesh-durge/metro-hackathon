const test = require('node:test');
const assert = require('node:assert/strict');
const { extractPartRequest: parse, normalizePart } = require('../intake');

test('accepts transcribed digits and multiline photo captions', () => {
  const spoken = parse('Voice transcript: six two zero five dash two R S bearing');
  assert.equal(spoken.normalizedPart, '6205-2RS');
  assert.equal(parse('Photo caption: SKF\n6205-ZZ\nbearing').normalizedPart, '6205-ZZ');
});

test('asks for missing or conflicting specifications', () => {
  for (const input of ['bearing chahiye', '6205 or 6206', 'urgent', '1200mm belt', 'bearing 6205 and belt']) {
    const result = parse(input);
    assert.equal(result.partNumber, null);
    assert.ok(result.needsClarification && result.clarificationQuestion && result.confidence < 0.7);
  }
  assert.equal(parse('SKF 6205-2RS').needsClarification, false);
  assert.equal(parse('Bhai urgently 4 SKF 6205-2RS bearings chahiye').quantity, 4);
});

test('separates deadlines from parts and detects production stops', () => {
  const result = parse('SKF 6205 bearing, line 2 stopped, need within 2 hours');
  assert.deepEqual([result.partText, result.deadlineMinutes, result.urgency], ['SKF 6205 bearing', 120, 'urgent']);
  assert.equal(parse('belt 2 ghante ke andar').deadlineMinutes, 120);
  assert.equal(parse('sensor in 30 mins').urgency, 'urgent');
  assert.equal(parse('valve before 4 PM').requestedDeadline, 'before 4 PM');
  assert.equal(parse('not urgent, pump next week').urgency, 'normal');
  assert.equal(parse('motor machine band hai').urgency, 'urgent');
});

test('normalizes bearing notation without merging suffixes or sizes', () => {
  for (const input of ['SKF 6205-2RS', 'skf6205 2rs', '62052RS bearing']) {
    assert.equal(normalizePart(input), '6205-2RS');
  }
  const codes = ['6205', '6205-ZZ', '6205-C3', '6205-2RS-C3', '6206'];
  assert.deepEqual(codes.map(normalizePart), codes);
  assert.notEqual(normalizePart('1.5 mm belt'), normalizePart('15mm belt'));
});

test('keeps technical details in English and Hinglish requests', () => {
  assert.equal(parse('Machine stopped, please need SKF 6205-2RS bearing').partText, 'SKF 6205-2RS bearing');
  assert.equal(parse('Bhai 6205 ka bearing chahiye urgent').partText, '6205 bearing');
  assert.equal(parse('  ').confidence, 0);
});

test('identifies parts and keeps measurements separate from models', () => {
  const part = parse('Need SKF6205-2RS brg');
  assert.deepEqual([part.brand, part.partName, part.partNumber], ['SKF', 'bearing', '6205-2RS']);
  assert.equal(parse('M8 × 40 bolt').size, 'M8 × 40');
  assert.equal(parse('10.5mm timing belt').size, '10.5mm');
  assert.equal(parse('10 mm timing belt').size, '10 mm');
  assert.equal(parse('24 V proximity sensor').quantity, null);
  const sensor = parse('Omron 24V proximity sensor model E2E-X5ME1');
  assert.deepEqual([sensor.partName, sensor.voltage, sensor.partNumber], ['proximity sensor', '24V', 'E2E-X5ME1']);
});
