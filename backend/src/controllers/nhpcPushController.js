const { pushToNhpc } = require('../services/nhpcPushService');
const { logAudit } = require('../services/auditService');

async function pushLatest(req, res, next) {
  try {
    const result = await pushToNhpc();
    await logAudit('nhpc_push', req, null, 'success', JSON.stringify(result));
    res.apiSuccess(result);
  } catch (error) {
    await logAudit('nhpc_push', req, null, 'failed', error.message);
    next(error);
  }
}

module.exports = { pushLatest };
