CREATE DATABASE IF NOT EXISTS astrolog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE astrolog;

CREATE TABLE IF NOT EXISTS users (
  user_id    INT AUTO_INCREMENT PRIMARY KEY,
  nickname   VARCHAR(50)  NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  zodiac_sign VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- rank는 MySQL 예약어이므로 rank_num 사용
CREATE TABLE IF NOT EXISTS horoscope_logs (
  log_id      INT AUTO_INCREMENT PRIMARY KEY,
  log_date    DATE         NOT NULL,
  zodiac_sign VARCHAR(20)  NOT NULL,
  rank_num    TINYINT      NOT NULL,
  description TEXT,
  UNIQUE KEY uq_date_zodiac (log_date, zodiac_sign)
);

CREATE TABLE IF NOT EXISTS user_diaries (
  diary_id    INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT      NOT NULL,
  diary_date  DATE     NOT NULL,
  satisfaction TINYINT NOT NULL,
  emotion_text VARCHAR(50) NOT NULL,
  memo        TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_date (user_id, diary_date),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_insights (
  insight_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT  NOT NULL,
  insight_date DATE NOT NULL,
  content      TEXT NOT NULL,
  tag          VARCHAR(50),
  tag_color    VARCHAR(20) DEFAULT '#29ABE2',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
