// 오늘 날짜의 운세 샘플 데이터를 DB에 삽입하는 스크립트
// 사용법: node seed-horoscope.js
require("dotenv").config();
const pool = require("./db");

const HOROSCOPES = [
  {
    zodiac_sign: "capricorn",
    rank_num: 1,
    description:
      "유익한 정보를 얻을 수 있어요. 잡지나 인터넷을 체크해봐요. 친구와의 대화에도 힌트가 있을지도 몰라요.",
  },
  {
    zodiac_sign: "virgo",
    rank_num: 2,
    description:
      "추첨 운이 좋아서 행복해요. 마음에 드는 것에 도전하면 좋아요.",
  },
  {
    zodiac_sign: "pisces",
    rank_num: 3,
    description: "예상 이상의 성과를 얻을 수 있어요. 무슨 일이든 적극적으로 도전해요.",
  },
  {
    zodiac_sign: "scorpio",
    rank_num: 4,
    description: "매력이 빛나 주목의 대상이 됩니다. 기쁜 권유가 있을지도 몰라요.",
  },
  {
    zodiac_sign: "gemini",
    rank_num: 5,
    description: "실력을 발휘할 기회입니다. 당신의 평판도 높아질 거에요.",
  },
  {
    zodiac_sign: "aries",
    rank_num: 6,
    description:
      "좋아하는 사람과의 관계가 진전될 것 같아요. 작은 선물을 주는 건 어떨까요?",
  },
  {
    zodiac_sign: "taurus",
    rank_num: 7,
    description:
      "성공을 향해 첫 걸음을 내딛을 수 있는 날이에요. 활동적으로 움직이면 좋아요.",
  },
  {
    zodiac_sign: "cancer",
    rank_num: 8,
    description: "알찬 시간을 보낼 수 있어요. 미래에 대해 생각하면 좋을 것 같아요.",
  },
  {
    zodiac_sign: "aquarius",
    rank_num: 9,
    description:
      "모두의 기대가 압박감으로 느껴져요. 실패를 두려워하지 말고 전진하세요.",
  },
  {
    zodiac_sign: "sagittarius",
    rank_num: 10,
    description: "동료와 의견이 맞지 않을지도 몰라요. 긍정적인 생각을 잊지마세요.",
  },
  {
    zodiac_sign: "leo",
    rank_num: 11,
    description:
      "생각을 강요해버릴 것 같아요. 상대방에게 다가가는 마음이 중요해요.",
  },
  {
    zodiac_sign: "libra",
    rank_num: 12,
    description:
      "이상과 현실의 차이에 실망해요. 조급해 하지말고 마음을 전환해서 긍정적인 자세로 임하세요.",
  },
];

async function seed() {
  const today = process.argv[2] || new Date().toISOString().slice(0, 10);
  console.log(`오늘 날짜(${today}) 운세 데이터를 삽입합니다...`);
  try {
    for (const h of HOROSCOPES) {
      await pool.query(
        `INSERT INTO horoscope_logs (log_date, zodiac_sign, rank_num, description)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE rank_num = VALUES(rank_num), description = VALUES(description)`,
        [today, h.zodiac_sign, h.rank_num, h.description],
      );
    }
    console.log("완료! 12개 별자리 운세 데이터가 저장되었습니다.");
  } catch (err) {
    console.error("오류:", err.message);
  } finally {
    await pool.end();
  }
}

seed();
