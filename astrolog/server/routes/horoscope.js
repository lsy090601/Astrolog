const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/horoscope/today
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [rows] = await pool.query(
      `SELECT zodiac_sign, rank_num AS \`rank\`, description
       FROM horoscope_logs
       WHERE log_date = ?
       ORDER BY rank_num ASC`,
      [today]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: '오늘의 운세 데이터가 없습니다.' });
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;
