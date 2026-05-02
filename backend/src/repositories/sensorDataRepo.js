const db = require('../../db');

function mapRow(row) {
  return {
    project_id: row.project_id,
    station_id: row.station_id,
    location: row.location,
    timestamp: row.timestamp,
    water_level: row.water_level,
    discharge: row.discharge,
    velocity: row.velocity,
    battery_voltage: row.battery_voltage,
    network_status: row.network_status,
  };
}

async function getLatestPerStation() {
  const [rows] = await db.query(
    `SELECT project_id, station_id, location, timestamp, water_level, discharge, velocity, battery_voltage, network_status
     FROM (
        SELECT
          sd.project_id,
          sd.station_id,
          sd.location,
          sd.timestamp,
          sd.water_level,
          sd.discharge,
          sd.velocity,
          sd.battery_voltage,
          sd.network_status,
          ROW_NUMBER() OVER (PARTITION BY sd.station_id ORDER BY sd.timestamp DESC) AS rn
        FROM sensor_data sd
      ) ranked
     WHERE ranked.rn = 1
     ORDER BY station_id`
  );
  return (rows || []).map(mapRow);
}

async function getHistoricalByStation(stationId, startDate, endDate) {
  const params = [stationId];
  const where = ['station_id = ?'];
  if (startDate) {
    where.push('timestamp >= ?');
    params.push(startDate);
  }
  if (endDate) {
    where.push('timestamp <= ?');
    params.push(endDate);
  }

  const [rows] = await db.query(
    `SELECT project_id, station_id, location, timestamp, water_level, discharge, velocity, battery_voltage, network_status
     FROM sensor_data
     WHERE ${where.join(' AND ')}
     ORDER BY timestamp DESC`,
    params
  );

  return (rows || []).map(mapRow);
}

async function insertSensorData(payload) {
  const {
    project_id,
    station_id,
    location,
    timestamp,
    water_level,
    discharge,
    velocity,
    battery_voltage,
    network_status,
    request_hash,
  } = payload;

  const [result] = await db.query(
    `INSERT INTO sensor_data
      (project_id, station_id, location, timestamp, water_level, discharge, velocity, battery_voltage, network_status, request_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE station_id = station_id`,
    [
      project_id,
      station_id,
      location,
      timestamp,
      water_level,
      discharge,
      velocity,
      battery_voltage,
      network_status,
      request_hash || null,
    ]
  );

  return {
    inserted: result.affectedRows === 1,
  };
}

async function exportData(stationId, startDate, endDate) {
  return getHistoricalByStation(stationId, startDate, endDate);
}

module.exports = {
  getLatestPerStation,
  getHistoricalByStation,
  insertSensorData,
  exportData,
};
