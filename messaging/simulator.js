const { businesses } = require('../db/seed');
const stock = require('../db/stock.json');
const { normalizePart } = require('../ai/intake');

const businessById = new Map(businesses.map((business) => [business.id, business]));

function normalizeFixtureTerm(value) {
  return normalizePart(value).replace(/\bneed\b/g, '').replace(/\s+/g, ' ').trim();
}

function hasRequestedPart(requestedPart, stockItem) {
  const requested = ' ' + normalizeFixtureTerm(requestedPart) + ' ';
  return stockItem.matchTerms.some((term) => requested.includes(' ' + normalizeFixtureTerm(term) + ' '));
}

function simulateReplies({ request, suppliers } = {}) {
  if (!request || typeof request !== 'object') {
    throw new TypeError('request must be a request object');
  }

  const requestedPart = request.normalizedPart || request.partText || request.message;
  if (typeof requestedPart !== 'string' || !requestedPart.trim()) {
    throw new TypeError('request must include normalizedPart, partText, or message');
  }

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
      item.quantity > 0 &&
      hasRequestedPart(requestedPart, item)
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
