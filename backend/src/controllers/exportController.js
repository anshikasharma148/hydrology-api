const AppError = require('../utils/appError');
const ERROR_CODES = require('../constants/errorCodes');
const { exportCsv } = require('../services/exportService');

async function exportDataCsv(req, res, next) {
  try {
    const { station_id: stationId, startDate, endDate } = req.query;
    if (!stationId) {
      throw new AppError('station_id is required', 400, ERROR_CODES.INVALID_INPUT);
    }
    const csv = await exportCsv(stationId, startDate || null, endDate || null);
    const filename = `sensor_data_${stationId}.csv`;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
}

module.exports = { exportDataCsv };
