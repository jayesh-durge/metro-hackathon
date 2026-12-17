const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { businesses } = require('../db/seed');
const { extractPartRequest } = require('../ai/intake');
const { rankSuppliers } = require('../matching/rank');
const PORT = Number(process.env.PORT || 3000);
const webRoot = path.join(__dirname, '..', 'web');
const requests = [];
let nextId = 1;

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; if (body.length > 1_000_000) reject(new Error('Request body too large')); });
    req.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch { reject(new Error('Body must be valid JSON')); } });
    req.on('error', reject);
  });
}
async function handleApi(req, res, url) {
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }); return res.end(); }
  if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { ok: true, service: 'partssos-demo' });
  if (req.method === 'GET' && url.pathname === '/api/businesses') return json(res, 200, businesses);
  if (req.method === 'GET' && url.pathname === '/api/requests') return json(res, 200, requests);
  if (req.method === 'POST' && url.pathname === '/api/requests') {
    const body = await readBody(req), message = String(body.message || '').trim();
    if (!message) return json(res, 400, { error: 'message is required' });
    const business = businesses.find((item) => item.id === (body.businessId || 'factory-1'));
    if (!business) return json(res, 400, { error: 'Unknown requesting business' });
    const extracted = extractPartRequest(message);
    const suppliers = rankSuppliers(businesses.filter((item) => item.type !== 'factory'), business.location, Number(body.radiusKm) || 15);
    const item = { id: 'req-' + nextId++, message, ...extracted, businessId: business.id, status: 'searching', createdAt: new Date().toISOString(), radiusKm: Number(body.radiusKm) || 15, suppliers, responses: [] };
    requests.unshift(item);
    return json(res, 201, item);
  }
  const responseMatch = url.pathname.match(/^\/api\/requests\/([^/]+)\/responses$/);
  if (req.method === 'POST' && responseMatch) {
    const item = requests.find((entry) => entry.id === responseMatch[1]);
    if (!item) return json(res, 404, { error: 'Request not found' });
    const body = await readBody(req);
    if (!item.suppliers.some((supplier) => supplier.id === body.supplierId)) return json(res, 400, { error: 'Supplier is not in this request radius' });
    if (typeof body.hasPart !== 'boolean') return json(res, 400, { error: 'hasPart must be true or false' });
    item.responses = item.responses.filter((entry) => entry.supplierId !== body.supplierId);
    item.responses.push({ supplierId: body.supplierId, hasPart: body.hasPart, price: Number(body.price) || null, etaMinutes: Number(body.etaMinutes) || null, repliedAt: new Date().toISOString() });
    if (item.responses.some((entry) => entry.hasPart)) item.status = 'matched';
    return json(res, 200, item);
  }
  const confirmMatch = url.pathname.match(/^\/api\/requests\/([^/]+)\/confirm$/);
  if (req.method === 'POST' && confirmMatch) {
    const item = requests.find((entry) => entry.id === confirmMatch[1]);
    if (!item) return json(res, 404, { error: 'Request not found' });
    const body = await readBody(req), response = item.responses.find((entry) => entry.supplierId === body.supplierId && entry.hasPart);
    if (!response) return json(res, 400, { error: 'Choose a supplier that replied Yes' });
    item.status = 'confirmed'; item.confirmedSupplierId = response.supplierId;
    return json(res, 200, item);
  }
  return json(res, 404, { error: 'API route not found' });
}
function serveFile(res, url) {
  const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const filePath = path.resolve(webRoot, requested);
  if (!filePath.startsWith(webRoot + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(filePath, (error, data) => {
    if (error) { res.writeHead(404); return res.end('Not found'); }
    const type = filePath.endsWith('.css') ? 'text/css' : filePath.endsWith('.js') ? 'text/javascript' : 'text/html';
    res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }); res.end(data);
  });
}
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  try { if (url.pathname.startsWith('/api/')) await handleApi(req, res, url); else serveFile(res, url); }
  catch (error) { json(res, 500, { error: error.message || 'Unexpected server error' }); }
}).listen(PORT, () => console.log('PartsSOS running at http://localhost:' + PORT));
