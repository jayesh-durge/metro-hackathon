const fs = require('node:fs');
const path = require('node:path');

const apiUrl = String(process.env.PARTS_API_URL || '').trim().replace(/\/$/, '');
if (apiUrl && !/^https:\/\//i.test(apiUrl) && !/^http:\/\/localhost(?::\d+)?$/i.test(apiUrl)) {
  throw new Error('PARTS_API_URL must be an https URL (localhost is allowed for local development).');
}
const output = `window.PARTS_API_URL = ${JSON.stringify(apiUrl)};\n`;
fs.writeFileSync(path.join(__dirname, '..', 'web', 'deploy-config.js'), output);
