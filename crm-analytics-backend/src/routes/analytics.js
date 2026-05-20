const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authMiddleware, managerOnly } = require('../../src/middleware/auth');

// Total calls per agent — any logged in user can see
router.get('/calls-summary', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT agent_id, COUNT(*) as total_calls,
             AVG(duration) as avg_duration
      FROM calls
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY agent_id
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Leaderboard — managers only
router.get('/leaderboard', authMiddleware, managerOnly, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const result = await pool.query(`
      SELECT a.name, COUNT(c.call_id) as total_calls,
             AVG(c.duration) as avg_duration
      FROM agents a
      JOIN calls c ON a.agent_id = c.agent_id
      WHERE c.created_at >= NOW() - INTERVAL '30 days'
      GROUP BY a.name
      ORDER BY total_calls DESC
      LIMIT $1
    `, [limit]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;