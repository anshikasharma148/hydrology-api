const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const [rows] = await db.query(
      'SELECT id, email, first_name, last_name, role, status, default_password, new_password FROM users WHERE email = ?',
      [email]
    );

    if (!rows || rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rows[0];
    const status = String(user.status || '').trim().toLowerCase();
    if (status !== 'active') {
      return res.status(401).json({ error: 'Account is not active' });
    }

    const storedPassword = user.new_password != null ? user.new_password : user.default_password;
    const match = await bcrypt.compare(password, storedPassword);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const name = [user.first_name, user.last_name].filter(Boolean).join(' ');
    const payload = { userId: user.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '7d' });

    try {
      await db.query(
        `INSERT INTO login_logs (user_id, email, name, role, ip_address, login_type, login_status)
         VALUES (?, ?, ?, ?, ?, 'user', 'success')`,
        [user.id, user.email, name, user.role, req.ip || req.connection?.remoteAddress || 'unknown']
      );
    } catch (logErr) {
      // ignore log failure
    }

    res.json({
      token,
      user: { id: user.id, email: user.email, name, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
