const http = require('node:http');
const { URL } = require('node:url');
const { loadConfig } = require('./config');
const { createClock } = require('../matching/policy');
const { createBusinessService } = require('./services/businessService');
const { createRequestService } = require('./services/requestService');
const { handleBusinessRoutes } = require('./routes/businesses');
const { handleRequestRoutes } = require('./routes/requests');
const { createStaticHandler } = require('./static');
const { json, sendOptions, sendError } = require('./utils/http');

function createApp(overrides = {}) {
  const config = { ...loadConfig(), ...overrides.config };
  const clock =
    overrides.clock ||
    createClock({ offsetMs: config.demoTimeOffsetMs });

  const businessService =
    overrides.businessService || createBusinessService(overrides.businesses);
  const requestService =
    overrides.requestService ||
    createRequestService({
      businessService,
      policy: config.radiusPolicy,
      clock,
      extractor: overrides.extractor,
    });
  const serveStatic = overrides.serveStatic || createStaticHandler(overrides.webRoot);

  async function handleApi(req, res, url) {
    if (req.method === 'OPTIONS') {
      return sendOptions(res);
    }
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return json(res, 200, { ok: true, service: 'partssos-demo' });
    }
    if (handleBusinessRoutes(req, res, url, businessService)) {
      return;
    }
    if (await handleRequestRoutes(req, res, url, requestService, config.maxBodyBytes)) {
      return;
    }
    return json(res, 404, { error: 'API route not found' });
  }

  const server = http.createServer(async (req, res) => {
    const requestOrigin = String(req.headers.origin || '').replace(/\/$/, '');
    if (requestOrigin && config.corsOrigins.includes(requestOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Max-Age', '86400');
    }
    let url;
    try {
      url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    } catch {
      return json(res, 400, { error: 'Invalid request URL' });
    }

    if (url.pathname.startsWith('/api/') || url.pathname === '/api') {
      try {
        await handleApi(req, res, url);
      } catch (error) {
        sendError(res, error);
      }
      return;
    }

    serveStatic(res, url);
  });

  return { server, config, clock, businessService, requestService };
}

function startServer(overrides = {}) {
  const app = createApp(overrides);
  const port = overrides.port ?? app.config.port;
  app.server.listen(port, () => {
    const addr = app.server.address();
    const activePort = typeof addr === 'object' && addr ? addr.port : port;
    console.log('PartsSOS running at http://localhost:' + activePort);
  });
  return app;
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
