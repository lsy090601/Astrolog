const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/chart?period=7|14|30
router.get('/', auth, async (req, res) => {
  const { user_id } = req.user;
  const period = parseInt(req.query.period) || 7;
  if (![7, 14, 30].includes(period)) {
    return res.status(400).json({ message: 'period는 7, 14, 30 중 하나여야 합니다.' });
  }
  try {
    const [rows] = await pool.query(
      `SELECT
         DATE_FORMAT(d.diary_date, '%m.%d') AS diary_date,
         d.satisfaction,
         h.rank_num AS horoscope_rank
       FROM user_diaries d
       INNER JOIN users u ON d.user_id = u.user_id
       INNER JOIN horoscope_logs h
         ON u.zodiac_sign = h.zodiac_sign
         AND d.diary_date = h.log_date
       WHERE d.user_id = ?
         AND d.diary_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY d.diary_date ASC`,
      [user_id, period]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;
