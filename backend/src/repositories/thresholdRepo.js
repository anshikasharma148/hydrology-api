const db = require('../../db');

async function getThresholdByStationId(stationId) {
  const [rows] = await db.query(
    `SELECT station_id, min_discharge, max_discharge, avg_discharge, hysteresis_band
     FROM station_thresholds
     WHERE station_id = ?
     LIMIT 1`,
    [stationId]
  );
  return rows[0] || null;
}

module.exports = { getThresholdByStationId };
