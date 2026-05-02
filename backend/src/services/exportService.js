const { exportData } = require('../repositories/sensorDataRepo');

function toCsv(rows) {
  const headers = [
    'project_id',
    'station_id',
    'location',
    'timestamp',
    'water_level',
    'discharge',
    'velocity',
    'battery_voltage',
    'network_status',
  ];

  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const value = row[h] == null ? '' : String(row[h]).replace(/"/g, '""');
          return `"${value}"`;
        })
        .join(',')
    ),
  ];
  return lines.join('\n');
}

async function exportCsv(stationId, startDate, endDate) {
  const rows = await exportData(stationId, startDate, endDate);
  return toCsv(rows);
}

module.exports = { exportCsv };
