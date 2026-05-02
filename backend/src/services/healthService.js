const db = require('../../db');
const { toUtcIso } = require('../utils/date');

async function getHealthStatus() {
  const start = Date.now();
  await db.query('SELECT 1');
  const latencyMs = Date.now() - start;

  return {
    status: 'ok',
    services: {
      database: 'connected',
      ingest: 'active',
      api: 'running',
    },
    latency_ms: latencyMs,
    timestamp: toUtcIso(new Date()),
  };
}

module.exports = { getHealthStatus };
