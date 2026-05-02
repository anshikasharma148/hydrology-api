ALTER TABLE sensor_data
  ADD COLUMN IF NOT EXISTS request_hash VARCHAR(64) NULL;

ALTER TABLE sensor_data
  ADD CONSTRAINT uq_sensor_station_time UNIQUE (station_id, timestamp);

CREATE INDEX idx_station_time ON sensor_data(station_id, timestamp DESC);
CREATE INDEX idx_sensor_time ON sensor_data(timestamp DESC);
CREATE INDEX idx_sensor_request_hash ON sensor_data(request_hash);
