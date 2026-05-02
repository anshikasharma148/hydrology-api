/**
 * Format a date for display (YYYY-MM-DD HH:mm:ss)
 */
function formatTimestamp(isoOrDate) {
  if (!isoOrDate) return '';
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (isNaN(d.getTime())) return String(isoOrDate);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}:${s}`;
}

/**
 * Normalize EWS API row (from live API response per station) to common shape.
 */
function normalizeEwsApiRow(row, stationName, recordIndex) {
  const dt = row.timestamp || '';
  const stationData = {
    Discharge: row.water_discharge,
    RiverLevel: row.water_level,
    RiverVelocity: row.surface_velocity,
    StationID: row.StationID,
    StationName: stationName,
    dt,
    ...row,
  };
  return {
    serviceType: 'EWS',
    timestamp: formatTimestamp(dt),
    dt,
    recordId: `ews-${stationName}-${recordIndex}-${Date.now()}`,
    senderId: row.DeviceID || row.StationID || stationName,
    stationData: JSON.stringify(stationData),
  };
}

/**
 * Normalize AWS API row to common shape.
 */
function normalizeAwsApiRow(row, stationName, recordIndex) {
  const dt = row.timestamp || '';
  const stationData = { ...row, StationName: stationName };
  return {
    serviceType: 'AWS',
    timestamp: formatTimestamp(dt),
    dt,
    recordId: `aws-${stationName}-${recordIndex}-${Date.now()}`,
    senderId: row.DeviceID || row.StationID || stationName,
    stationData: JSON.stringify(stationData),
  };
}

/**
 * Normalize DB row from EWS_retrieved_db_data to common shape.
 */
function normalizeEwsDbRow(row) {
  const ts = row.timestamp;
  const dt = ts instanceof Date ? ts.toISOString() : (ts && String(ts));
  const stationData = {
    Discharge: row.water_discharge,
    RiverLevel: row.water_level,
    RiverVelocity: row.surface_velocity,
    StationID: row.StationID,
    StationName: row.StationName,
    dt,
    ...row,
  };
  return {
    serviceType: String(row.ServicesID || 'EWS').toUpperCase() === 'AWS' ? 'AWS' : 'EWS',
    timestamp: formatTimestamp(ts),
    dt,
    recordId: row.id != null ? row.id : `ews-db-${row.StationID}-${row.timestamp}`,
    senderId: row.DeviceID || row.StationID || '',
    stationData: JSON.stringify(stationData),
  };
}

/**
 * Normalize DB row from AWS_retrieved_db_data to common shape.
 */
function normalizeAwsDbRow(row) {
  const ts = row.timestamp;
  const dt = ts instanceof Date ? ts.toISOString() : (ts && String(ts));
  const stationData = { ...row, dt };
  return {
    serviceType: String(row.ServicesID || 'AWS').toUpperCase() === 'EWS' ? 'EWS' : 'AWS',
    timestamp: formatTimestamp(ts),
    dt,
    recordId: row.id != null ? row.id : `aws-db-${row.StationID}-${row.timestamp}`,
    senderId: row.DeviceID || row.StationID || '',
    stationData: JSON.stringify(stationData),
  };
}

module.exports = {
  formatTimestamp,
  normalizeEwsApiRow,
  normalizeAwsApiRow,
  normalizeEwsDbRow,
  normalizeAwsDbRow,
};
