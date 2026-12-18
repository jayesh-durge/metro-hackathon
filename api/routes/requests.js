const { json, readBody } = require('../utils/http');
const { ValidationError } = require('../utils/errors');
const { extractPartRequest } = require('../../ai/intake');
const { validateCreateRequest } = require('../utils/validation');

function safeDecodeId(rawId) {
  try {
    return decodeURIComponent(rawId);
  } catch {
    throw new ValidationError('Invalid request ID encoding');
  }
}

async function handleRequestRoutes(req, res, url, requestService, maxBodyBytes) {
  if (req.method === 'GET' && url.pathname === '/api/requests') {
    json(res, 200, requestService.listRequests());
    return true;
  }

  if (req.method === 'POST' && url.pathname === '/api/requests/preview') {
    const { message } = validateCreateRequest(await readBody(req, maxBodyBytes));
    json(res, 200, extractPartRequest(message));
    return true;
  }

  if (req.method === 'POST' && url.pathname === '/api/requests') {
    const body = await readBody(req, maxBodyBytes);
    const created = requestService.createRequest(body);
    json(res, 201, created);
    return true;
  }

  const responseMatch = url.pathname.match(/^\/api\/requests\/([^/]+)\/responses$/);
  if (req.method === 'POST' && responseMatch) {
    const requestId = safeDecodeId(responseMatch[1]);
    const body = await readBody(req, maxBodyBytes);
    const updated = requestService.submitResponse(requestId, body);
    json(res, 200, updated);
    return true;
  }

  const confirmMatch = url.pathname.match(/^\/api\/requests\/([^/]+)\/confirm$/);
  if (req.method === 'POST' && confirmMatch) {
    const requestId = safeDecodeId(confirmMatch[1]);
    const body = await readBody(req, maxBodyBytes);
    const updated = requestService.confirmSupplier(requestId, body);
    json(res, 200, updated);
    return true;
  }

  return false;
}

module.exports = { handleRequestRoutes };
