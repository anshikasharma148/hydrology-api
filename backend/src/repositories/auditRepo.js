const db = require('../../db');

async function insertAuditLog({
  eventType,
  apiKeyHash,
  endpoint,
  payloadJson,
  status,
  message,
}) {
  try {
    await db.query(
      `INSERT INTO audit_logs
      (event_type, api_key_hash, endpoint, payload_json, status, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
      [eventType, apiKeyHash || null, endpoint || null, payloadJson || null, status || null, message || null]
    );
  } catch (error) {
    // fallback log if table is not yet provisioned
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'audit_log_write_failed',
        message: error.message,
      })
    );
  }
}

module.exports = { insertAuditLog };
