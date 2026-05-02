const { getRealtimeData } = require('../services/realtimeService');

async function getRealtime(req, res, next) {
  try {
    const data = await getRealtimeData();
    res.apiSuccess(data);
  } catch (error) {
    next(error);
  }
}

module.exports = { getRealtime };
