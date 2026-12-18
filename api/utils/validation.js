const { ValidationError } = require('./errors');

function validateCreateRequest(body, defaultRadiusKm, maxRadiusKm) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  if (typeof body.message !== 'string' || !body.message.trim()) {
    throw new ValidationError('message is required');
  }
  const message = body.message.trim();

  let businessId = 'factory-1';
  if (body.businessId !== undefined && body.businessId !== null) {
    if (typeof body.businessId !== 'string' || !body.businessId.trim()) {
      throw new ValidationError('businessId must be a non-empty string');
    }
    businessId = body.businessId.trim();
  }

  let radiusKm = defaultRadiusKm;
  if (body.radiusKm !== undefined && body.radiusKm !== null) {
    if (
      typeof body.radiusKm !== 'number' ||
      !Number.isFinite(body.radiusKm) ||
      body.radiusKm <= 0 ||
      body.radiusKm > maxRadiusKm
    ) {
      throw new ValidationError(
        `radiusKm must be a finite positive number up to ${maxRadiusKm}`
      );
    }
    radiusKm = body.radiusKm;
  }

  return { message, businessId, radiusKm };
}

function validateSupplierResponse(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  if (typeof body.supplierId !== 'string' || !body.supplierId.trim()) {
    throw new ValidationError('supplierId is required');
  }
  const supplierId = body.supplierId.trim();

  if (typeof body.hasPart !== 'boolean') {
    throw new ValidationError('hasPart must be true or false');
  }

  let price = null;
  if (body.price !== undefined && body.price !== null) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      throw new ValidationError('price must be a finite non-negative number');
    }
    price = body.price;
  }

  let etaMinutes = null;
  if (body.etaMinutes !== undefined && body.etaMinutes !== null) {
    if (
      typeof body.etaMinutes !== 'number' ||
      !Number.isFinite(body.etaMinutes) ||
      body.etaMinutes <= 0
    ) {
      throw new ValidationError('etaMinutes must be a finite positive number');
    }
    etaMinutes = body.etaMinutes;
  }

  return {
    supplierId,
    hasPart: body.hasPart,
    price,
    etaMinutes,
  };
}

function validateConfirmRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  if (typeof body.supplierId !== 'string' || !body.supplierId.trim()) {
    throw new ValidationError('supplierId is required');
  }

  return { supplierId: body.supplierId.trim() };
}

module.exports = {
  validateCreateRequest,
  validateSupplierResponse,
  validateConfirmRequest,
};
