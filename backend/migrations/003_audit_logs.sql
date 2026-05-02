CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  api_key_hash VARCHAR(128) NULL,
  endpoint VARCHAR(255) NULL,
  payload_json JSON NULL,
  status VARCHAR(32) NULL,
  message TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_event_time (event_type, created_at DESC),
  INDEX idx_audit_api_key (api_key_hash)
);
