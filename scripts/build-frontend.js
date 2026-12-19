const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.join(__dirname, '..');
const apiUrl = String(process.env.PARTS_API_URL || '').trim().replace(/\/$/, '');
if (apiUrl && !/^https:\/\//i.test(apiUrl) && !/^http:\/\/localhost(?::\d+)?$/i.test(apiUrl)) {
  throw new Error('PARTS_API_URL must be an https URL (localhost is allowed for local development).');
}
const output = `window.PARTS_API_URL = ${JSON.stringify(apiUrl)};\n`;
const webRoot = path.join(projectRoot, 'web');
const distRoot = path.join(projectRoot, 'dist');
fs.writeFileSync(path.join(webRoot, 'deploy-config.js'), output);
fs.rmSync(distRoot, { recursive: true, force: true });
fs.cpSync(webRoot, distRoot, { recursive: true });
