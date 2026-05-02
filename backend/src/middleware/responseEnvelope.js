function responseEnvelope(req, res, next) {
  res.apiSuccess = (data, statusCode = 200) => {
    res.status(statusCode).json({
      version: 'v1',
      success: true,
      data,
    });
  };

  res.apiError = (message, errorCode, statusCode = 500, details = null) => {
    const body = {
      version: 'v1',
      success: false,
      message,
      error_code: errorCode,
    };
    if (details) body.details = details;
    res.status(statusCode).json(body);
  };

  next();
}

module.exports = responseEnvelope;
