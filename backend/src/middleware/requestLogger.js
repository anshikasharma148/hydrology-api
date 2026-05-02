const { insertAuditLog } = require('../repositories/auditRepo');

async function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', async () => {
    const latencyMs = Date.now() - start;
    const logEntry = {
      level: 'info',
      event: 'api_access',
      method: req.method,
      endpoint: req.originalUrl,
      status: res.statusCode,
      latency_ms: latencyMs,
      api_key_hash: req.apiKeyHash || null,
      ip: req.ip,
      timestamp: new Date().toISOString(),
    };
    console.log(JSON.stringify(logEntry));

    await insertAuditLog({
      eventType: 'api_access',
      apiKeyHash: req.apiKeyHash,
      endpoint: req.originalUrl,
      payloadJson: JSON.stringify({ method: req.method, query: req.query }),
      status: String(res.statusCode),
      message: `latency_ms=${latencyMs}`,
    });
  });

  next();
}

module.exports = requestLogger;
