const { normalizePart } = require('../ai/intake');

const STOCK_STATUS = Object.freeze({
  MATCH: 'match',
  NO_MATCH: 'no_match',
  UNKNOWN: 'unknown',
});

/**
 * Extracts a normalized part string from a stock entry (string or object).
 * @param {string|object} entry
 * @returns {{ normalized: string, available: boolean }}
 */
function parseStockEntry(entry) {
  if (typeof entry === 'string') {
    return { normalized: normalizePart(entry), available: true };
  }
  if (!entry || typeof entry !== 'object') {
    return { normalized: '', available: false };
  }

  if (entry.inStock === false) {
    return { normalized: '', available: false };
  }
  const qty = entry.quantity ?? entry.qty;
  if (typeof qty === 'number' && qty <= 0) {
    return { normalized: '', available: false };
  }

  const rawPart = entry.normalizedPart ?? entry.partNumber ?? entry.part ?? entry.name ?? '';
  return { normalized: normalizePart(rawPart), available: true };
}

/**
 * Evaluates whether a supplier's stock data matches a requested normalized part.
 * Preserves suppliers without stock data as 'unknown' so ask-network flow still works.
 *
 * @param {object} supplier
 * @param {string} requestedPart
 * @returns {{ status: 'match'|'no_match'|'unknown', matchedItem: string|object|null }}
 */
function evaluateSupplierStock(supplier, requestedPart) {
  if (!supplier || supplier.stock === undefined || supplier.stock === null) {
    return { status: STOCK_STATUS.UNKNOWN, matchedItem: null };
  }

  const normalizedQuery = normalizePart(requestedPart || '');
  if (!normalizedQuery) {
    return { status: STOCK_STATUS.UNKNOWN, matchedItem: null };
  }

  if (!Array.isArray(supplier.stock)) {
    return { status: STOCK_STATUS.UNKNOWN, matchedItem: null };
  }

  for (const entry of supplier.stock) {
    const parsed = parseStockEntry(entry);
    if (parsed.available && parsed.normalized && parsed.normalized === normalizedQuery) {
      return { status: STOCK_STATUS.MATCH, matchedItem: entry };
    }
  }

  return { status: STOCK_STATUS.NO_MATCH, matchedItem: null };
}

module.exports = {
  STOCK_STATUS,
  evaluateSupplierStock,
};
