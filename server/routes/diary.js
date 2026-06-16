const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// POST /api/diary - 오늘 일기 저장 (당일 중복 시 덮어쓰기)
router.post('/', auth, async (req, res) => {
  const { satisfaction, emotion_text, memo } = req.body;
  const { user_id } = req.user;
  if (!satisfaction || !emotion_text) {
    return res.status(400).json({ message: '만족도와 감정은 필수입니다.' });
  }
  try {
    const today = new Date().toISOString().slice(0, 10);
    await pool.query(
      `INSERT INTO user_diaries (user_id, diary_date, satisfaction, emotion_text, memo)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         satisfaction  = VALUES(satisfaction),
         emotion_text  = VALUES(emotion_text),
         memo          = VALUES(memo)`,
      [user_id, today, satisfaction, emotion_text, memo || null]
    );
    res.json({ message: '기록이 저장되었습니다.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// GET /api/diary/history - 지난 기록 (horoscope_logs JOIN)
router.get('/history', auth, async (req, res) => {
  const { user_id } = req.user;
  try {
    const [rows] = await pool.query(
      `SELECT
         d.diary_id,
         DATE_FORMAT(d.diary_date, '%Y.%m.%d') AS diary_date,
         d.satisfaction,
         d.emotion_text,
         d.memo,
         h.rank_num AS horoscope_rank
       FROM user_diaries d
       INNER JOIN users u ON d.user_id = u.user_id
       INNER JOIN horoscope_logs h
         ON u.zodiac_sign = h.zodiac_sign
         AND d.diary_date = h.log_date
       WHERE d.user_id = ?
       ORDER BY d.diary_date DESC
       LIMIT 30`,
      [user_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// PUT /api/diary/:id - 일기 수정
router.put('/:id', auth, async (req, res) => {
  const { satisfaction, emotion_text, memo } = req.body;
  const { user_id } = req.user;
  const { id } = req.params;
  if (!satisfaction || !emotion_text) {
    return res.status(400).json({ message: '만족도와 감정은 필수입니다.' });
  }
  try {
    const [result] = await pool.query(
      `UPDATE user_diaries SET satisfaction = ?, emotion_text = ?, memo = ?
       WHERE diary_id = ? AND user_id = ?`,
      [satisfaction, emotion_text, memo || null, id, user_id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json({ message: '수정되었습니다.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// DELETE /api/diary/:id - 일기 삭제
router.delete('/:id', auth, async (req, res) => {
  const { user_id } = req.user;
  const { id } = req.params;
  try {
    const [result] = await pool.query(
      `DELETE FROM user_diaries WHERE diary_id = ? AND user_id = ?`,
      [id, user_id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json({ message: '삭제되었습니다.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;
