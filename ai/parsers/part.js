const parts = require('../data/parts.json');
const brands = require('../data/brands.json');
const brandPattern = new RegExp(String.raw`\b(${brands.join("|")})(?=\b|\d)`, 'i');
const aliases = Object.entries(parts).map(([name, words]) => [name, new RegExp('\\b(' + words.join('|') + ')\\b', 'i')]);

function identifyPart(text) {
  const brand = text.match(brandPattern)?.[0].toUpperCase() ?? null;
  const description = text.replace(brandPattern, ' ');
  const match = aliases.find(([, pattern]) => pattern.test(description));
  const partName = match?.[0] ?? null;
  const remaining = match ? description.replace(match[1], '') : '';
  const multiple = aliases.some(([, pattern]) => pattern.test(remaining));
  const size = description.match(/\b(?:M\d+(?:\.\d+)?(?:\s*[x×]\s*\d+(?:\.\d+)?)?|\d+(?:\.\d+)?(?:\s*[x×]\s*\d+(?:\.\d+)?)*\s*(?:mm|cm|inch|inches))\b/i)?.[0] ?? null;
  const voltage = description.match(/\b\d+(?:\.\d+)?\s*V(?:DC|AC)?\b/i)?.[0] ?? null;
  const model = description.match(/\b(?:model|p\/n|part no\.?)\s*[:#]?\s*([a-z0-9][\w./-]*\d[\w/-]*)\b/i)?.[1];
  const codes = description.replace(size ?? '', ' ').replace(voltage ?? '', ' ')
    .match(/\b[1267]\d{3,4}(?:[a-z]\w*|2RS1?|2Z)?(?:[-/][a-z0-9]+|\s+(?:2RS1?|ZZ|2Z|C[2345]|RS|Z)\b)*(?![\w/-])/gi) ?? [];
  const ambiguous = multiple || new Set(codes).size > 1 || /\b(?:or|ya)\b/i.test(description);
  const belt = description.match(/\b(?:SPA[- ]\d{4}|B[- ]\d{2})\b/i)?.[0];
  const bearing = !partName || partName === 'bearing' ? codes[0] : undefined;
  const partNumber = ambiguous ? null : (model ?? belt ?? bearing)?.toUpperCase() ?? null;
  return { partName, brand, partNumber, size, voltage, ambiguous };
}

module.exports = { identifyPart, brandPattern };
