const { ingestData } = require('../services/ingestService');
const { logAudit } = require('../services/auditService');

async function ingest(req, res, next) {
  try {
    const result = await ingestData(req.body);
    await logAudit('ingest', req, req.body, 'success', result.message);
    res.apiSuccess(result);
  } catch (error) {
    await logAudit('ingest', req, req.body, 'failed', error.message);
    next(error);
  }
}

module.exports = { ingest };
