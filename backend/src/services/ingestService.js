const crypto = require('crypto');
const { z } = require('zod');
const AppError = require('../utils/appError');
const ERROR_CODES = require('../constants/errorCodes');
const { toUtcIso } = require('../utils/date');
const { insertSensorData } = require('../repositories/sensorDataRepo');
const { evaluateAlert } = require('./alertService');

const ingestSchema = z.object({
  project_id: z.string().min(1),
  station_id: z.string().min(1),
  location: z.string().min(1),
  timestamp: z.string().min(1),
  water_level: z.number(),
  discharge: z.number().min(0),
  velocity: z.number().min(0),
  battery_voltage: z.number().min(0),
  network_status: z.string().min(1),
});

function buildRequestHash(payload) {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

async function ingestData(payload) {
  const parsed = ingestSchema.safeParse(payload);
  if (!parsed.success) {
    throw new AppError(
      'Invalid ingest payload',
      400,
      ERROR_CODES.INVALID_INPUT,
      parsed.error.flatten()
    );
  }

  const data = parsed.data;
  const utcTimestamp = toUtcIso(data.timestamp);
  if (!utcTimestamp) {
    throw new AppError('Invalid timestamp format', 400, ERROR_CODES.INVALID_INPUT);
  }

  const enriched = {
    ...data,
    timestamp: utcTimestamp,
    request_hash: buildRequestHash({ ...data, timestamp: utcTimestamp }),
  };

  const result = await insertSensorData(enriched);
  if (!result.inserted) {
    return {
      success: true,
      message: 'Duplicate ignored',
    };
  }

  const alert = await evaluateAlert(enriched);
  return {
    success: true,
    message: 'Data ingested',
    record: {
      ...enriched,
      alert,
    },
  };
}

module.exports = { ingestData };
