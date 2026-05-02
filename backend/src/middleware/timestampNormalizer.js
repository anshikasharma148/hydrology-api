const AppError = require('../utils/appError');
const ERROR_CODES = require('../constants/errorCodes');
const { toUtcIso } = require('../utils/date');

function timestampNormalizer(req, res, next) {
  if (!req.body || typeof req.body !== 'object') return next();

  if (req.body.timestamp != null) {
    const normalized = toUtcIso(req.body.timestamp);
    if (!normalized) {
      return next(new AppError('Invalid timestamp format', 400, ERROR_CODES.INVALID_INPUT));
    }
    req.body.timestamp = normalized;
  }
  return next();
}

module.exports = timestampNormalizer;
