const { evaluateSupplierStock, STOCK_STATUS } = require('./stockMatcher');

const EARTH_RADIUS_KM = 6371;
const DEFAULT_RADIUS_KM = 15;

/**
 * Checks whether a coordinate object has valid finite lat/lng bounds.
 * @param {unknown} loc
 * @returns {boolean}
 */
function isValidLocation(loc) {
  if (!loc || typeof loc !== 'object') return false;
  const { lat, lng } = loc;
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Computes Haversine distance in kilometres between two locations.
 * Returns null if either coordinate is missing or invalid (never returns NaN).
 *
 * @param {{ lat: number, lng: number }} a
 * @param {{ lat: number, lng: number }} b
 * @returns {number|null}
 */
function distanceKm(a, b) {
  if (!isValidLocation(a) || !isValidLocation(b)) {
    return null;
  }

  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lng - a.lng);

  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const rawH =
    sinLat * sinLat +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * sinLon * sinLon;

  // Clamp h to [0, 1] to guard against floating-point overshoot on antipodal points.
  const h = Math.min(1, Math.max(0, rawH));
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Ranks suppliers nearest-first within radiusKm using deterministic tie-breaking by supplier ID.
 * Excludes suppliers with invalid coordinates or known non-matching stock.
 * Suppliers with unavailable stock data remain eligible for ask-network simulation.
 *
 * @param {Array<object>} suppliers
 * @param {{ lat: number, lng: number }} origin
 * @param {number} [radiusKm=15]
 * @param {{ normalizedPart?: string }} [options]
 * @returns {Array<object>}
 */
function rankSuppliers(suppliers, origin, radiusKm = DEFAULT_RADIUS_KM, options = {}) {
  if (!isValidLocation(origin)) {
    const err = new Error('Invalid origin coordinates');
    err.statusCode = 400;
    throw err;
  }

  if (typeof radiusKm !== 'number' || !Number.isFinite(radiusKm) || radiusKm <= 0) {
    const err = new Error('radiusKm must be a finite positive number');
    err.statusCode = 400;
    throw err;
  }

  if (!Array.isArray(suppliers)) {
    return [];
  }

  const { normalizedPart } = options || {};
  const seenIds = new Set();
  const ranked = [];

  for (const supplier of suppliers) {
    if (!supplier || typeof supplier !== 'object' || !supplier.id) continue;
    if (seenIds.has(supplier.id)) continue;

    const rawDistance = distanceKm(origin, supplier.location);
    if (rawDistance === null) continue;

    const roundedDistance = Number(rawDistance.toFixed(1));
    if (roundedDistance > radiusKm) continue;

    let stockStatus = STOCK_STATUS.UNKNOWN;
    if (normalizedPart) {
      const stockEval = evaluateSupplierStock(supplier, normalizedPart);
      if (stockEval.status === STOCK_STATUS.NO_MATCH) {
        continue;
      }
      stockStatus = stockEval.status;
    }

    seenIds.add(supplier.id);
    ranked.push({
      ...supplier,
      location: { lat: supplier.location.lat, lng: supplier.location.lng },
      distanceKm: roundedDistance,
      ...(normalizedPart ? { stockStatus } : {}),
    });
  }

  ranked.sort((a, b) => {
    if (a.distanceKm !== b.distanceKm) {
      return a.distanceKm - b.distanceKm;
    }
    const idA = String(a.id);
    const idB = String(b.id);
    return idA < idB ? -1 : idA > idB ? 1 : 0;
  });

  return ranked;
}

module.exports = {
  distanceKm,
  isValidLocation,
  rankSuppliers,
};
