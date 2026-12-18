const { identifyPart, brandPattern } = require('../parsers/part');
const { cleanRequest } = require('../parsers/request');

function normalizedKey(text, { partNumber, partName }) {
  if (partNumber && (!partName || partName === 'bearing')) {
    return partNumber.replace(/^([1267]\d{3,4}?)(?=[A-Z]|2RS|2Z)/, '$1-').replace(/\s+/g, '-');
  }
  return text.replace(brandPattern, '').toLowerCase().replace(/\s*[×x]\s*(?=\d)/g, 'x')
    .replace(/(\d)\s+(mm|cm|v)\b(?![- ]belts?\b)/g, '$1$2').trim();
}

function normalizePart(value) {
  const text = cleanRequest(String(value ?? ''));
  return normalizedKey(text, identifyPart(text));
}

module.exports = { normalizePart, normalizedKey };
