const { getThresholdByStationId } = require('../repositories/thresholdRepo');
const { insertAuditLog } = require('../repositories/auditRepo');

const lastAlertState = new Map();

function evaluateDischarge(discharge, threshold, previousState) {
  const min = Number(threshold.min_discharge);
  const max = Number(threshold.max_discharge);
  const avg = Number(threshold.avg_discharge);
  const hysteresis = Number(threshold.hysteresis_band || 0);

  if (Number.isNaN(discharge)) {
    return { alert: 'ORANGE', reason: 'Discharge value unavailable' };
  }

  if (discharge > max) {
    return { alert: 'RED', reason: 'Discharge exceeded max threshold' };
  }
  if (discharge < min) {
    return { alert: 'ORANGE', reason: 'Discharge below min threshold' };
  }

  if (previousState === 'RED' && discharge >= (max - hysteresis)) {
    return { alert: 'RED', reason: 'Discharge near critical boundary (hysteresis)' };
  }
  if (previousState === 'ORANGE' && discharge <= (min + hysteresis)) {
    return { alert: 'ORANGE', reason: 'Discharge near warning boundary (hysteresis)' };
  }
  if (discharge > avg) {
    return { alert: 'ORANGE', reason: 'Discharge above average threshold' };
  }

  return { alert: 'GREEN', reason: 'Discharge within normal threshold' };
}

async function evaluateAlert(data) {
  const threshold = await getThresholdByStationId(data.station_id);
  if (!threshold) {
    return { alert: 'GREEN', reason: 'Threshold not configured for station' };
  }

  const previous = lastAlertState.get(data.station_id);
  const result = evaluateDischarge(Number(data.discharge), threshold, previous);
  lastAlertState.set(data.station_id, result.alert);

  if (result.alert !== 'GREEN') {
    await insertAuditLog({
      eventType: 'alert_trigger',
      apiKeyHash: null,
      endpoint: null,
      payloadJson: JSON.stringify({
        station_id: data.station_id,
        discharge: data.discharge,
      }),
      status: result.alert,
      message: result.reason,
    });
  }

  return result;
}

module.exports = { evaluateAlert };
