const express = require('express');
const axios = require('axios');
const db = require('../db');
const auth = require('../middleware/auth');
const {
  normalizeEwsApiRow,
  normalizeAwsApiRow,
  normalizeEwsDbRow,
  normalizeAwsDbRow,
} = require('../utils/normalize');

const router = express.Router();
const EWS_LIVE_URL = 'http://115.242.156.230:5000/api/ews-live/all';
const AWS_LIVE_URL = 'http://115.242.156.230:5000/api/aws-live/all';

router.use(auth);

function parseDateMaybe(value) {
  if (!value) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

function buildTimeWhereClause(start, end) {
  const conditions = [];
  const params = [];
  if (start) {
    conditions.push('timestamp >= ?');
    params.push(start);
  }
  if (end) {
    conditions.push('timestamp <= ?');
    params.push(end);
  }
  return { conditions, params };
}

function filterByDtRange(items, start, end) {
  if (!start && !end) return items;
  const startMs = start ? start.getTime() : null;
  const endMs = end ? end.getTime() : null;
  return items.filter((x) => {
    const ms = new Date(x.dt).getTime();
    if (Number.isNaN(ms)) return false;
    if (startMs != null && ms < startMs) return false;
    if (endMs != null && ms > endMs) return false;
    return true;
  });
}

/**
 * GET /api/data/ews?page=1&limit=10&stationId=ST001
 * Read from EWS_retrieved_db_data
 */
router.get('/ews', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;
    const stationId = req.query.stationId || '';
    const start = parseDateMaybe(req.query.start);
    const end = parseDateMaybe(req.query.end);

    let where = '';
    const params = [];
    const time = buildTimeWhereClause(start, end);
    const conditions = [];
    if (stationId) {
      conditions.push('StationID = ?');
      params.push(stationId);
    }
    conditions.push(...time.conditions);
    params.push(...time.params);
    if (conditions.length) where = ` WHERE ${conditions.join(' AND ')}`;
    params.push(limit, offset);

    const [rows] = await db.query(
      `SELECT * FROM EWS_retrieved_db_data ${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
      params
    );
    const [[countResult]] = await db.query(
      `SELECT COUNT(*) AS total FROM EWS_retrieved_db_data ${where}`,
      params.slice(0, params.length - 2)
    );
    const total = countResult?.total ?? 0;

    const data = rows.map(normalizeEwsDbRow);
    res.json({ data, total, page, limit });
  } catch (err) {
    console.error('EWS DB error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/data/aws?page=1&limit=10&stationId=ST015
 * Read from AWS_retrieved_db_data
 */
router.get('/aws', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;
    const stationId = req.query.stationId || '';
    const start = parseDateMaybe(req.query.start);
    const end = parseDateMaybe(req.query.end);

    let where = '';
    const params = [];
    const time = buildTimeWhereClause(start, end);
    const conditions = [];
    if (stationId) {
      conditions.push('StationID = ?');
      params.push(stationId);
    }
    conditions.push(...time.conditions);
    params.push(...time.params);
    if (conditions.length) where = ` WHERE ${conditions.join(' AND ')}`;
    params.push(limit, offset);

    const [rows] = await db.query(
      `SELECT * FROM AWS_retrieved_db_data ${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
      params
    );
    const [[countResult]] = await db.query(
      `SELECT COUNT(*) AS total FROM AWS_retrieved_db_data ${where}`,
      params.slice(0, params.length - 2)
    );
    const total = countResult?.total ?? 0;

    const data = rows.map(normalizeAwsDbRow);
    res.json({ data, total, page, limit });
  } catch (err) {
    console.error('AWS DB error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/data/ews-live?stationName=Vasudhara
 * Proxy EWS live API and normalize. Optional stationName to filter.
 */
router.get('/ews-live', async (req, res) => {
  try {
    const stationName = req.query.stationName || '';
    const startRange = parseDateMaybe(req.query.start);
    const endRange = parseDateMaybe(req.query.end);
    const response = await axios.get(EWS_LIVE_URL, { timeout: 15000 });
    const raw = response.data?.data || response.data || {};
    const all = [];
    for (const [name, rows] of Object.entries(raw)) {
      if (stationName && name !== stationName) continue;
      if (!Array.isArray(rows)) continue;
      rows.forEach((row, i) => {
        all.push(normalizeEwsApiRow({ ...row, StationID: row.StationID || name }, name, i));
      });
    }
    const filtered = filterByDtRange(all, startRange, endRange);
    filtered.sort((a, b) => new Date(b.dt) - new Date(a.dt));
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const total = filtered.length;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);
    res.json({ data, total, page, limit });
  } catch (err) {
    console.error('EWS live error:', err.message);
    res.status(502).json({
      error: 'Live EWS API is unreachable. The external service may be down or not accessible from this server. Use "From database" to view stored data.',
    });
  }
});

/**
 * GET /api/data/aws-live?stationName=Lambagad
 * Proxy AWS live API and normalize.
 */
router.get('/aws-live', async (req, res) => {
  try {
    const stationName = req.query.stationName || '';
    const startRange = parseDateMaybe(req.query.start);
    const endRange = parseDateMaybe(req.query.end);
    const response = await axios.get(AWS_LIVE_URL, { timeout: 15000 });
    const raw = response.data?.data || response.data || {};
    const all = [];
    for (const [name, rows] of Object.entries(raw)) {
      if (stationName && name !== stationName) continue;
      if (!Array.isArray(rows)) continue;
      rows.forEach((row, i) => {
        all.push(normalizeAwsApiRow(row, name, i));
      });
    }
    const filtered = filterByDtRange(all, startRange, endRange);
    filtered.sort((a, b) => new Date(b.dt) - new Date(a.dt));
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const total = filtered.length;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);
    res.json({ data, total, page, limit });
  } catch (err) {
    console.error('AWS live error:', err.message);
    res.status(502).json({
      error: 'Live AWS API is unreachable. The external service may be down or not accessible from this server. Use "From database" to view stored data.',
    });
  }
});

module.exports = router;
