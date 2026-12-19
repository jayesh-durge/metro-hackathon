const { loadRadiusPolicy, parseNonNegativeEnv } = require('../matching/policy');

function loadConfig(env = process.env) {
  const rawPort = Number(env.PORT || 3000);
  const port = Number.isFinite(rawPort) && rawPort >= 0 ? rawPort : 3000;

  return {
    port,
    corsOrigins: String(env.CORS_ORIGINS || 'http://localhost:3000')
      .split(',').map((origin) => origin.trim().replace(/\/$/, '')).filter(Boolean),
    maxBodyBytes: 1_000_000,
    radiusPolicy: loadRadiusPolicy(env),
    demoTimeOffsetMs: parseNonNegativeEnv(env.DEMO_TIME_OFFSET_MS, 0),
  };
}

module.exports = { loadConfig };
