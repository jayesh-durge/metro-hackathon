const { rankSuppliers } = require('./rank');

const DEFAULT_POLICY = Object.freeze({
  defaultRadiusKm: 15,
  expansionAfterMs: 10 * 60 * 1000,
  expansionStepKm: 15,
  maxRadiusKm: 60,
});

/**
 * Parses a positive finite number from an env string, falling back to defaultVal.
 * @param {string|undefined} raw
 * @param {number} defaultVal
 * @returns {number}
 */
function parsePositiveEnv(raw, defaultVal) {
  if (raw === undefined || raw === null || raw === '') return defaultVal;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultVal;
}

/**
 * Parses a non-negative finite integer from an env string, falling back to defaultVal.
 * @param {string|undefined} raw
 * @param {number} defaultVal
 * @returns {number}
 */
function parseNonNegativeEnv(raw, defaultVal) {
  if (raw === undefined || raw === null || raw === '') return defaultVal;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : defaultVal;
}

/**
 * Builds radius expansion policy from environment variables or overrides.
 * @param {object} [env]
 * @returns {{ defaultRadiusKm: number, expansionAfterMs: number, expansionStepKm: number, maxRadiusKm: number }}
 */
function loadRadiusPolicy(env = process.env) {
  const maxRadiusKm = parsePositiveEnv(env.MAX_RADIUS_KM, DEFAULT_POLICY.maxRadiusKm);
  const defaultRadiusKm = Math.min(
    parsePositiveEnv(env.DEFAULT_RADIUS_KM, DEFAULT_POLICY.defaultRadiusKm),
    maxRadiusKm
  );
  const expansionAfterMs = parsePositiveEnv(
    env.RADIUS_EXPANSION_AFTER_MS,
    DEFAULT_POLICY.expansionAfterMs
  );
  const expansionStepKm = parsePositiveEnv(
    env.RADIUS_EXPANSION_STEP_KM,
    DEFAULT_POLICY.expansionStepKm
  );

  return {
    defaultRadiusKm,
    expansionAfterMs,
    expansionStepKm,
    maxRadiusKm,
  };
}

/**
 * Creates a deterministic, injectable clock for production and demo/test time simulation.
 * @param {{ nowFn?: () => number, offsetMs?: number }} [options]
 */
function createClock(options = {}) {
  const nowFn = typeof options.nowFn === 'function' ? options.nowFn : () => Date.now();
  let offsetMs = Number.isFinite(options.offsetMs) ? options.offsetMs : 0;

  return {
    baseNowMs: () => nowFn(),
    nowMs: () => nowFn() + offsetMs,
    nowIso: () => new Date(nowFn() + offsetMs).toISOString(),
    getOffsetMs: () => offsetMs,
    setOffsetMs: (ms) => {
      if (typeof ms === 'number' && Number.isFinite(ms)) {
        offsetMs = ms;
      }
    },
    advanceBy: (ms) => {
      if (typeof ms === 'number' && Number.isFinite(ms) && ms >= 0) {
        offsetMs += ms;
      }
    },
  };
}

/**
 * Evaluates and applies automatic radius expansion to a single request if eligible.
 * Mutates request in-place (radiusKm, suppliers, expansionCount) only when an expansion step occurs.
 * Preserves all existing supplier responses and never decreases radius or exceeds maxRadiusKm.
 *
 * @param {object} request
 * @param {{ suppliers: Array<object>, origin: { lat: number, lng: number }, policy: object, nowMs: number }} context
 * @returns {boolean} True if radius was expanded, false otherwise.
 */
function applyRadiusExpansion(request, { suppliers, origin, policy, nowMs }) {
  if (!request || request.status === 'confirmed') {
    return false;
  }

  const hasPositiveMatch = Array.isArray(request.responses) &&
    request.responses.some((entry) => entry.hasPart === true);
  if (hasPositiveMatch) {
    return false;
  }

  const createdMs = Date.parse(request.createdAt);
  if (!Number.isFinite(createdMs) || !Number.isFinite(nowMs)) {
    return false;
  }

  const elapsedMs = nowMs - createdMs;
  if (elapsedMs < policy.expansionAfterMs) {
    return false;
  }

  const currentCount = Number.isInteger(request.expansionCount) ? request.expansionCount : 0;
  const targetSteps = Math.floor(elapsedMs / policy.expansionAfterMs);
  if (targetSteps <= currentCount) {
    return false;
  }

  if (request.radiusKm >= policy.maxRadiusKm) {
    request.expansionCount = targetSteps;
    return false;
  }

  const stepsToAdd = targetSteps - currentCount;
  const nextRadius = Math.min(
    policy.maxRadiusKm,
    request.radiusKm + stepsToAdd * policy.expansionStepKm
  );

  request.expansionCount = targetSteps;

  if (nextRadius <= request.radiusKm) {
    return false;
  }

  request.radiusKm = nextRadius;
  request.suppliers = rankSuppliers(suppliers, origin, nextRadius, {
    normalizedPart: request.normalizedPart,
  });

  return true;
}

module.exports = {
  DEFAULT_POLICY,
  parseNonNegativeEnv,
  loadRadiusPolicy,
  createClock,
  applyRadiusExpansion,
};
