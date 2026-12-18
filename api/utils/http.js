const { AppError, ValidationError } = require('./errors');

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(data));
}

function sendOptions(res) {
  res.writeHead(204, CORS_HEADERS);
  res.end();
}

function readBody(req, maxBytes = 1_000_000) {
  return new Promise((resolve, reject) => {
    let body = '';
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      body += chunk;
      if (Buffer.byteLength(body, 'utf8') > maxBytes) {
        settled = true;
        reject(new AppError(413, 'Request body too large'));
      }
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (!body.trim()) {
        resolve({});
        return;
      }
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        reject(new ValidationError('Body must be valid JSON'));
        return;
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        reject(new ValidationError('Request body must be a JSON object'));
        return;
      }
      resolve(parsed);
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function sendError(res, error) {
  if (error instanceof AppError) {
    return json(res, error.statusCode, { error: error.message });
  }
  if (error && typeof error.statusCode === 'number' && error.statusCode >= 400 && error.statusCode < 500) {
    return json(res, error.statusCode, { error: error.message || 'Bad request' });
  }
  console.error('Unhandled API error:', error && error.message ? error.message : 'Unknown error');
  return json(res, 500, { error: 'Internal server error' });
}

module.exports = {
  json,
  sendOptions,
  readBody,
  sendError,
};
