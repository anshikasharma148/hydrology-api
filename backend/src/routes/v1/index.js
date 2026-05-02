const express = require('express');
const { getRealtime } = require('../../controllers/realtimeController');
const { getStations, getStationData } = require('../../controllers/stationController');
const { ingest } = require('../../controllers/ingestController');
const { pushLatest } = require('../../controllers/nhpcPushController');
const { health } = require('../../controllers/healthController');
const { exportDataCsv } = require('../../controllers/exportController');

const router = express.Router();

router.get('/realtime', getRealtime);
router.get('/stations', getStations);
router.get('/stations/:station_id/data', getStationData);
router.post('/data', ingest);
router.post('/nhpc/push', pushLatest);
router.get('/health', health);
router.get('/export.csv', exportDataCsv);

module.exports = router;
