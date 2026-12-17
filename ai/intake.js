// Replaceable deterministic fallback. Keep the exported contract stable for the API.
function extractPartRequest(message) {
  const text = String(message || '').trim();
  const urgency = /urgent|line down|stopped|shutdown|asap|2 hours/i.test(text) ? 'urgent' : 'normal';
  const partText = text.replace(/(?:line|machine)\s*\d+\s*(?:is\s*)?(?:down|stopped)?/ig, '').trim();
  return { partText: partText || text, normalizedPart: normalizePart(partText || text), urgency, confidence: text ? 0.62 : 0 };
}
function normalizePart(value) {
  return String(value).toLowerCase().replace(/\b(skf|urgent|need|please|asap)\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
module.exports = { extractPartRequest, normalizePart };
