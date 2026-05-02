const AppError = require('../utils/appError');
const ERROR_CODES = require('../constants/errorCodes');
const { listStations } = require('../repositories/stationRepo');
const { getHistoricalByStation } = require('../repositories/sensorDataRepo');
const { toUtcIso } = require('../utils/date');

async function getStations(req, res, next) {
  try {
    const stations = await listStations();
    res.apiSuccess(stations);
  } catch (error) {
    next(error);
  }
}

async function getStationData(req, res, next) {
  try {
    const stationId = req.params.station_id;
    const { startDate, endDate } = req.query;
    if (!stationId) {
      throw new AppError('station_id is required', 400, ERROR_CODES.INVALID_INPUT);
    }

    const rows = await getHistoricalByStation(stationId, startDate || null, endDate || null);
    const formatted = rows.map((x) => ({ ...x, timestamp: toUtcIso(x.timestamp) }));
    res.apiSuccess(formatted);
  } catch (error) {
    next(error);
  }
}

module.exports = { getStations, getStationData };
