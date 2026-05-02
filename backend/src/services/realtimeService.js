const { getLatestPerStation } = require('../repositories/sensorDataRepo');
const { evaluateAlert } = require('./alertService');
const { toUtcIso } = require('../utils/date');

let cache = { data: null, expiresAt: 0 };
const ttlMs = Number(process.env.REALTIME_CACHE_TTL_MS || 3000);

async function getRealtimeData() {
  const now = Date.now();
  if (cache.data && now < cache.expiresAt) return cache.data;

  const rows = await getLatestPerStation();
  const enriched = await Promise.all(
    rows.map(async (row) => {
      const alert = await evaluateAlert(row);
      return {
        ...row,
        timestamp: toUtcIso(row.timestamp),
        alert,
      };
    })
  );

  cache = { data: enriched, expiresAt: now + ttlMs };
  return enriched;
}

module.exports = { getRealtimeData };
