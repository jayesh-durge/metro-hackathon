const { cleanRequest, readMessage } = require('./parsers/request');
const { identifyPart } = require('./parsers/part');
const { normalizePart, normalizedKey } = require('./normalization/normalizePart');
const { parseTiming } = require('./parsers/urgency');
const { assess } = require('./utils/confidence');

function extractPartRequest(message) {
  const text = readMessage(message);
  const timing = parseTiming(text);
  const cleaned = cleanRequest(text.replace(timing.requestedDeadline ?? '', ''));
  const count = cleaned.match(/^(\d{1,3})\s+(?:pcs?\s+)?(?!mm\b|cm\b|inches?\b|inch\b|v(?:ac|dc)?\b|hp\b|x\b)(?=[a-z]|[1267]\d{3})/i);
  const partText = count ? cleaned.slice(count[0].length) : cleaned;
  const part = identifyPart(partText);
  return { partText: partText || text, ...part, normalizedPart: normalizedKey(partText, part),
    quantity: count ? Number(count[1]) : null,
    ...timing, ...assess(part, text) };
}
module.exports = { extractPartRequest, normalizePart };
