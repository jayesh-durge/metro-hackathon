const { extractPartRequest } = require('../../ai/intake');
const { simulateReplies } = require('../../messaging/simulator');
const { rankSuppliers, isValidLocation } = require('../../matching/rank');
const { applyRadiusExpansion, createClock } = require('../../matching/policy');
const { ValidationError, NotFoundError, ConflictError } = require('../utils/errors');
const {
  validateCreateRequest,
  validateSupplierResponse,
  validateConfirmRequest,
} = require('../utils/validation');

const REQUEST_STATUS = Object.freeze({
  SEARCHING: 'searching',
  MATCHED: 'matched',
  CONFIRMED: 'confirmed',
});

function serializeRequest(item) {
  const { expansionCount, ...rest } = item;
  return {
    ...rest,
    suppliers: item.suppliers.map((s) => ({
      ...s,
      location: s.location ? { ...s.location } : s.location,
    })),
    responses: item.responses.map((r) => ({ ...r })),
  };
}

function createRequestService({ businessService, policy, clock = createClock(), extractor = extractPartRequest }) {
  const requests = [];
  let nextId = 1;

  function collectReplies(item) {
    if (!item.simulateReplies) return;
    const suppliers = item.suppliers.filter(s => !item.responses.some(r => r.supplierId === s.id));
    for (const reply of simulateReplies({ request: item, suppliers })) {
      item.responses.push({ ...reply, repliedAt: clock.nowIso() });
      if (reply.hasPart) item.status = REQUEST_STATUS.MATCHED;
    }
  }

  function expandIfEligible(item) {
    const business = businessService.getBusinessById(item.businessId);
    if (!business || !isValidLocation(business.location)) {
      return false;
    }
    const expanded = applyRadiusExpansion(item, {
      suppliers: businessService.listSuppliers(),
      origin: business.location,
      policy,
      nowMs: clock.nowMs(),
    });
    if (expanded) collectReplies(item);
    return expanded;
  }

  function findRequestOrThrow(requestId) {
    const item = requests.find((entry) => entry.id === requestId);
    if (!item) {
      throw new NotFoundError('Request not found');
    }
    return item;
  }

  return {
    listRequests() {
      for (const item of requests) {
        expandIfEligible(item);
      }
      return requests.map(serializeRequest);
    },

    createRequest(payload) {
      const { message, businessId, radiusKm } = validateCreateRequest(
        payload,
        policy.defaultRadiusKm,
        policy.maxRadiusKm
      );

      const business = businessService.getBusinessById(businessId);
      if (!business) {
        throw new NotFoundError('Unknown requesting business');
      }
      if (!isValidLocation(business.location)) {
        throw new ValidationError('Requesting business has invalid location coordinates');
      }

      const extracted = extractor(message);
      const suppliers = rankSuppliers(
        businessService.listSuppliers(),
        business.location,
        radiusKm,
        { normalizedPart: extracted.normalizedPart }
      );

      const item = {
        id: 'req-' + nextId++,
        message,
        ...extracted,
        businessId: business.id,
        status: REQUEST_STATUS.SEARCHING,
        createdAt: new Date(clock.baseNowMs()).toISOString(),
        radiusKm,
        suppliers,
        responses: [],
        simulateReplies: payload.simulateReplies === true,
        expansionCount: 0,
      };

      collectReplies(item);
      requests.unshift(item);
      return serializeRequest(item);
    },

    submitResponse(requestId, payload) {
      const item = findRequestOrThrow(requestId);
      expandIfEligible(item);

      if (item.status === REQUEST_STATUS.CONFIRMED) {
        throw new ConflictError('Request is already confirmed and no longer accepts responses');
      }

      const { supplierId, hasPart, price, etaMinutes } = validateSupplierResponse(payload);

      const knownSupplier = businessService.getSupplierById(supplierId);
      if (!knownSupplier) {
        throw new NotFoundError('Supplier not found');
      }

      if (!item.suppliers.some((supplier) => supplier.id === supplierId)) {
        throw new ValidationError('Supplier is not in this request radius');
      }

      const existing = item.responses.find((entry) => entry.supplierId === supplierId);
      if (existing) {
        const isIdentical =
          existing.hasPart === hasPart &&
          existing.price === price &&
          existing.etaMinutes === etaMinutes;

        if (isIdentical) {
          return serializeRequest(item);
        }
        throw new ConflictError('Supplier has already submitted a different response');
      }

      item.responses.push({
        supplierId,
        hasPart,
        price,
        etaMinutes,
        repliedAt: clock.nowIso(),
      });

      if (item.responses.some((entry) => entry.hasPart === true)) {
        item.status = REQUEST_STATUS.MATCHED;
      }

      return serializeRequest(item);
    },

    confirmSupplier(requestId, payload) {
      const item = findRequestOrThrow(requestId);
      const { supplierId } = validateConfirmRequest(payload);

      if (item.status === REQUEST_STATUS.CONFIRMED) {
        if (item.confirmedSupplierId === supplierId) {
          return serializeRequest(item);
        }
        throw new ConflictError('Request is already confirmed with another supplier');
      }

      if (!item.suppliers.some((supplier) => supplier.id === supplierId)) {
        throw new ValidationError('Supplier is not in this request');
      }

      const positiveResponse = item.responses.find(
        (entry) => entry.supplierId === supplierId && entry.hasPart === true
      );
      if (!positiveResponse) {
        throw new ConflictError('Choose a supplier that replied Yes');
      }

      item.status = REQUEST_STATUS.CONFIRMED;
      item.confirmedSupplierId = positiveResponse.supplierId;
      return serializeRequest(item);
    },
  };
}

module.exports = {
  REQUEST_STATUS,
  createRequestService,
};
