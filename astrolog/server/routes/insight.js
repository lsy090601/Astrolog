const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const axios = require('axios');

// GET /api/insight
router.get('/', auth, async (req, res) => {
  const { user_id } = req.user;
  try {
    const [rows] = await pool.query(
      `SELECT insight_id,
              DATE_FORMAT(insight_date, '%Y.%m.%d') AS insight_date,
              content, tag, tag_color
       FROM user_insights
       WHERE user_id = ?
       ORDER BY insight_date DESC`,
      [user_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// POST /api/insight/generate - 최근 7일 데이터 → Claude API → DB 저장
router.post('/generate', auth, async (req, res) => {
  const { user_id, zodiac_sign } = req.user;
  try {
    const [diaries] = await pool.query(
      `SELECT
         DATE_FORMAT(d.diary_date, '%Y-%m-%d') AS diary_date,
         d.satisfaction,
         d.emotion_text,
         d.memo,
         h.rank_num AS horoscope_rank
       FROM user_diaries d
       INNER JOIN horoscope_logs h
         ON ? = h.zodiac_sign
         AND d.diary_date = h.log_date
       WHERE d.user_id = ?
         AND d.diary_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       ORDER BY d.diary_date ASC`,
      [zodiac_sign, user_id]
    );

    if (diaries.length === 0) {
      return res.status(400).json({ message: '인사이트 생성을 위해 최소 1일 이상의 기록이 필요합니다.' });
    }

    const summaryText = diaries
      .map(
        (d) =>
          `날짜: ${d.diary_date}, 운세순위: ${d.horoscope_rank}위, 만족도: ${d.satisfaction}/5, 감정: ${d.emotion_text}${d.memo ? `, 메모: ${d.memo}` : ''}`
      )
      .join('\n');

    let content;
    const tag = '패턴 발견';
    const tag_color = '#29ABE2';

    if (process.env.CLAUDE_API_KEY) {
      const prompt = `다음은 사용자의 최근 7일간 운세와 감정 기록입니다:\n\n${summaryText}\n\n위 데이터를 분석하여 운세 순위와 만족도, 감정 사이의 패턴이나 인사이트를 한국어로 2~3문장으로 작성해주세요. 친근하고 긍정적인 톤으로 작성해주세요.`;
      const apiRes = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 300,
          messages: [{ role: 'user', content: prompt }],
        },
        {
          headers: {
            'x-api-key': process.env.CLAUDE_API_KEY,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
        }
      );
      content = apiRes.data.content[0].text;
    } else {
      const avgSat = (diaries.reduce((s, d) => s + Number(d.satisfaction), 0) / diaries.length).toFixed(1);
      const avgRank = Math.round(diaries.reduce((s, d) => s + Number(d.horoscope_rank), 0) / diaries.length);
      content = `최근 ${diaries.length}일간 평균 만족도는 ${avgSat}점, 평균 운세 순위는 ${avgRank}위였어요. 꾸준히 기록을 남기면 더 정확한 패턴을 발견할 수 있어요! ✨`;
    }

    const today = new Date().toISOString().slice(0, 10);
    const [result] = await pool.query(
      'INSERT INTO user_insights (user_id, insight_date, content, tag, tag_color) VALUES (?, ?, ?, ?, ?)',
      [user_id, today, content, tag, tag_color]
    );

    res.json({
      insight_id: result.insertId,
      insight_date: today.replace(/-/g, '.'),
      content,
      tag,
      tag_color,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;
