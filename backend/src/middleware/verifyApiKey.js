const crypto = require('crypto');
const AppError = require('../utils/appError');
const ERROR_CODES = require('../constants/errorCodes');

function getAllowedKeys() {
  const raw = process.env.API_KEYS || '';
  return raw
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

function hashApiKey(apiKey) {
  return crypto.createHash('sha256').update(apiKey).digest('hex');
}

function verifyApiKey(req, res, next) {
  const apiKey = req.header('x-api-key');
  if (!apiKey) {
    return next(new AppError('API key is required', 401, ERROR_CODES.UNAUTHORIZED));
  }

  const allowed = getAllowedKeys();
  if (!allowed.length || !allowed.includes(apiKey)) {
    return next(new AppError('Invalid API key', 401, ERROR_CODES.UNAUTHORIZED));
  }

  req.apiKeyHash = hashApiKey(apiKey);
  return next();
}

module.exports = verifyApiKey;
