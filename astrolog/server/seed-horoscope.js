// 오늘 날짜의 운세 샘플 데이터를 DB에 삽입하는 스크립트
// 사용법: node seed-horoscope.js
require("dotenv").config();
const pool = require("./db");

const HOROSCOPES = [
  {
    zodiac_sign: "gemini",
    rank_num: 1,
    description:
      "예상외의 행운이 찾아올 것 같아요. 든든한 서포터즈도 나타날 것 같아요. 소원을 얘기하면 좋아요.",
  },
  {
    zodiac_sign: "aquarius",
    rank_num: 2,
    description:
      "찾고 있던 물건을 찾을지도 몰라요. 친구와의 수다에 힌트가 있을 것 같아요.",
  },
  {
    zodiac_sign: "libra",
    rank_num: 3,
    description: "후배를 돌보면 좋은 날이에요. 곤란하면 상담해줘요.",
  },
  {
    zodiac_sign: "leo",
    rank_num: 4,
    description: "사랑에 새로운 전개가 있을 것 같아요. 자신의 기분에 솔직해져요.",
  },
  {
    zodiac_sign: "aries",
    rank_num: 5,
    description: "대만족스러운 쇼핑을 할 수 있어요. 정보 수집에 힘써요.",
  },
  {
    zodiac_sign: "sagittarius",
    rank_num: 6,
    description:
      "주위 사람들과의 대화가 무르익을 것 같아요. 취미와 관련된 이야기를 추천해요.",
  },
  {
    zodiac_sign: "virgo",
    rank_num: 7,
    description:
      "즐거운 하루가 될 것 같아요. 처음 가는 장소에 가보는 건 어떨까요?",
  },
  {
    zodiac_sign: "capricorn",
    rank_num: 8,
    description: "여유롭게 지낼 수 있어요. 일도 침착하게 해낼 수 있어요.",
  },
  {
    zodiac_sign: "taurus",
    rank_num: 9,
    description:
      "가족 일에 쫓길지도 몰라요. 제대로 시간을 내서 대응하세요.",
  },
  {
    zodiac_sign: "cancer",
    rank_num: 10,
    description: "실수로 인한 문제가 발생해요. 우선은 바로 사과하세요.",
  },
  {
    zodiac_sign: "scorpio",
    rank_num: 11,
    description:
      "돈 씀씀이로 후회할 것 같아요. 지갑의 끈을 조이는 것이 좋아요.",
  },
  {
    zodiac_sign: "pisces",
    rank_num: 12,
    description:
      "뜻대로 되지 않아 짜증나요. 심호흡을 하고 침착해져요. 이럴 때일수록 친절한 대응이 좋아요.",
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
