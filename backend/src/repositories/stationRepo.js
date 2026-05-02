const db = require('../../db');

async function listStations() {
  const [rows] = await db.query(
    `SELECT
      StationID AS station_id,
      StationName AS name,
      StationName AS location,
      Latitude AS lat,
      Longitude AS \`long\`
     FROM master_station_db
     ORDER BY ServicesID, StationName`
  );
  return rows || [];
}

module.exports = { listStations };
