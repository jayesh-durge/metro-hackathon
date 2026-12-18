const { json } = require('../utils/http');

function handleBusinessRoutes(req, res, url, businessService) {
  if (req.method === 'GET' && url.pathname === '/api/businesses') {
    json(res, 200, businessService.listBusinesses());
    return true;
  }
  return false;
}

module.exports = { handleBusinessRoutes };
