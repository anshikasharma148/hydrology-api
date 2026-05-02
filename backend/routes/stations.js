const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

/**
 * GET /api/stations
 * List stations from master_station_db (read-only).
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT StationID, ServicesID, StationName, Longitude, Latitude
       FROM master_station_db
       ORDER BY ServicesID, StationName`
    );
    res.json({ stations: rows || [] });
  } catch (err) {
    console.error('Stations error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
