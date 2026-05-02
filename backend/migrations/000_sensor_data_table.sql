CREATE TABLE IF NOT EXISTS sensor_data (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id VARCHAR(64) NOT NULL,
  station_id VARCHAR(64) NOT NULL,
  location VARCHAR(255) NOT NULL,
  timestamp DATETIME(3) NOT NULL,
  water_level DOUBLE NOT NULL,
  discharge DOUBLE NOT NULL,
  velocity DOUBLE NOT NULL,
  battery_voltage DOUBLE NOT NULL,
  network_status VARCHAR(32) NOT NULL,
  request_hash VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
