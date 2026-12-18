const { businesses } = require('../db/seed');
const stock = require('../db/stock.json');
const { normalizePart, extractPartRequest } = require('../ai/intake');

const businessById = new Map(businesses.map((business) => [business.id, business]));

function normalizeFixtureTerm(value) {
  return normalizePart(value).toLowerCase().replace(/^[:\s]*(?:for\s+)?(?:an?\s+)?/, '')
    .replace(/\b(belt|sensor|valve)s\b/g, '$1').replace(/[-,/\s]+/g, ' ').trim();
}

function hasRequestedPart(requested, stockItem) {
  const names = [stockItem.partName, stockItem.normalizedPart, ...stockItem.matchTerms];
  return names.some(term => normalizeFixtureTerm(term) === requested);
}

function simulateReplies({ request, suppliers } = {}) {
  if (!request || typeof request !== 'object') {
    throw new TypeError('request must be a request object');
  }

  const requestedPart = request.normalizedPart || request.partText || request.message;
  if (typeof requestedPart !== 'string' || !requestedPart.trim()) {
    throw new TypeError('request must include normalizedPart, partText, or message');
  }

  const parsed = request.normalizedPart ? request : extractPartRequest(requestedPart);
  const requested = normalizeFixtureTerm(parsed.normalizedPart);
  const quantity = request.quantity ?? parsed.quantity ?? 1;
  const supplierList = suppliers || businesses.filter((business) => business.type !== 'factory');
  if (!Array.isArray(supplierList)) {
    throw new TypeError('suppliers must be an array');
  }

  return supplierList.map((supplier) => {
    const business = businessById.get(supplier.id);
    if (!business || business.type === 'factory') {
      throw new TypeError('Unknown supplier ID: ' + supplier.id);
    }

    const stockItem = stock.find((item) =>
      item.supplierId === supplier.id &&
      !parsed.ambiguous && quantity > 0 && item.quantity >= quantity &&
      hasRequestedPart(requested, item)
    );

    if (!stockItem) {
      return { supplierId: supplier.id, hasPart: false, price: null, etaMinutes: null };
    }

    const profile = business.responseProfile;
    const [minimumEta, maximumEta] = stockItem.etaRangeMinutes;
    const etaRange = maximumEta - minimumEta + 1;
    const etaMinutes = minimumEta + ((profile.responseDelayMinutes + profile.etaAdjustmentMinutes) % etaRange);

    return {
      supplierId: supplier.id,
      hasPart: true,
      price: Math.round(stockItem.priceInr * profile.priceMultiplier),
      etaMinutes
    };
  });
}

module.exports = { simulateReplies };
