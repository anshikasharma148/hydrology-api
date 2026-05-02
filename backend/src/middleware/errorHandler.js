const ERROR_CODES = require('../constants/errorCodes');

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const code = err.errorCode || ERROR_CODES.INTERNAL_ERROR;
  const message = err.message || 'Internal server error';

  console.error(
    JSON.stringify({
      level: 'error',
      event: 'api_error',
      message,
      error_code: code,
      status,
      endpoint: req.originalUrl,
      stack: err.stack,
      timestamp: new Date().toISOString(),
    })
  );

  res.status(status).json({
    version: 'v1',
    success: false,
    message,
    error_code: code,
  });
}

module.exports = errorHandler;
