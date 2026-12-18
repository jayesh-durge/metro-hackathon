const { extractPartRequest } = require('../intake');

// One record per line. Reject incomplete quotes instead of shifting columns.
function fields(line, separator) {
  const cells = [''];
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === separator && !quoted) cells.push('');
    else if (line[i] !== '"') cells[cells.length - 1] += line[i];
    else if (quoted && line[i + 1] === '"') {
      cells[cells.length - 1] += '"';
      i++;
    } else quoted = !quoted;
  }
  return quoted ? [] : cells.map(cell => cell.trim());
}

function parseInventory(input) {
  const lines = String(input ?? '').trim().split(/\r?\n/).filter(line => line.trim());
  const separator = lines[0]?.match(/[\t;|,]/)?.[0];
  const header = fields(lines[0] ?? '', separator).map(field => field.toLowerCase());
  const item = header.findIndex(key => /^(item|part|description|part name|name)$/.test(key));
  const qty = header.findIndex(key => /^(qty|quantity|stock)$/.test(key));
  const brand = header.findIndex(key => /^(brand|company|make)$/.test(key));
  const model = header.findIndex(key => /^(model|part number|part no\.?|sku)$/.test(key));
  const hasHeader = item >= 0 || model >= 0;
  if (hasHeader) lines.shift();

  return lines.map(raw => {
    const cells = fields(raw, separator);
    const row = raw.match(/^(.+?)\s+(?:qty\s*[:=]?\s*|x\s*)?(\d+)(?:\s*pcs?)?$/i);
    const plain = !separator && !hasHeader;
    const explicitQty = row && /(?:\bqty\b|\bx\s*\d|\d\s*pcs?$)/i.test(raw);
    const description = plain ? (explicitQty ? row[1] : raw) : cells[hasHeader ? item : 0];
    const count = plain ? (explicitQty ? row[2] : '') : cells[hasHeader ? qty : 1];
    const quantity = /^\d+$/.test(count) && Number.isSafeInteger(Number(count)) ? Number(count) : null;
    const make = cells[hasHeader ? brand : 2];
    const code = hasHeader && cells[model];
    const part = extractPartRequest([make, description, code && 'model ' + code].filter(Boolean).join(' '));
    const malformed = !cells.length || (hasHeader && cells.length !== header.length);
    return { raw, ...part, brand: make || part.brand, quantity,
      needsReview: malformed || quantity === null || part.needsClarification };
  });
}

module.exports = { parseInventory };
