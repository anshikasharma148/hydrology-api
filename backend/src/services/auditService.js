const { insertAuditLog } = require('../repositories/auditRepo');

async function logAudit(eventType, req, payload, status, message) {
  await insertAuditLog({
    eventType,
    apiKeyHash: req.apiKeyHash,
    endpoint: req.originalUrl,
    payloadJson: payload ? JSON.stringify(payload) : null,
    status,
    message,
  });
}

module.exports = { logAudit };
