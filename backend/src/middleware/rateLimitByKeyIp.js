const AppError = require('../utils/appError');
const ERROR_CODES = require('../constants/errorCodes');

const windowMs = 60 * 1000;
const maxRequests = Number(process.env.RATE_LIMIT_PER_MIN || 100);
const bucket = new Map();

function rateLimitByKeyIp(req, res, next) {
  const key = `${req.apiKeyHash || 'unknown'}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
  const now = Date.now();
  const current = bucket.get(key);

  if (!current || now > current.resetAt) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }

  current.count += 1;
  if (current.count > maxRequests) {
    return next(new AppError('Rate limit exceeded', 429, ERROR_CODES.RATE_LIMIT));
  }
  return next();
}

module.exports = rateLimitByKeyIp;
