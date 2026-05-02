require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.HYDROLOGY_DB_HOST,
  user: process.env.HYDROLOGY_DB_USER,
  password: process.env.HYDROLOGY_DB_PASSWORD,
  database: 'Hydrology',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
});

async function queryWithTiming(sql, params = []) {
  const start = Date.now();
  const result = await pool.query(sql, params);
  const elapsedMs = Date.now() - start;
  return { result, elapsedMs };
}

module.exports = pool;
module.exports.queryWithTiming = queryWithTiming;