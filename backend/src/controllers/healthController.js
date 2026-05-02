const { getHealthStatus } = require('../services/healthService');

async function health(req, res, next) {
  try {
    const status = await getHealthStatus();
    res.apiSuccess(status);
  } catch (error) {
    next(error);
  }
}

module.exports = { health };
