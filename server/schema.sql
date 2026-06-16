CREATE DATABASE IF NOT EXISTS astrolog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE astrolog;

-- 재실행 시 깔끔하게 재생성 (FK 의존 역순 DROP)
DROP TABLE IF EXISTS user_insights;
DROP TABLE IF EXISTS user_diaries;
DROP TABLE IF EXISTS horoscope_logs;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  user_id     INT          AUTO_INCREMENT PRIMARY KEY,
  nickname    VARCHAR(50)  NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  zodiac_sign VARCHAR(20)  NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE horoscope_logs (
  log_date    DATE        NOT NULL,
  zodiac_sign VARCHAR(20) NOT NULL,
  rank_num    TINYINT     NOT NULL CHECK (rank_num BETWEEN 1 AND 12),
  description TEXT,
  PRIMARY KEY (log_date, zodiac_sign)
);

CREATE TABLE user_diaries (
  diary_id     INT         AUTO_INCREMENT PRIMARY KEY,
  user_id      INT         NOT NULL,
  diary_date   DATE        NOT NULL,
  satisfaction TINYINT     NOT NULL CHECK (satisfaction BETWEEN 1 AND 5),
  emotion_text VARCHAR(50) NOT NULL,
  memo         TEXT,
  created_at   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_date (user_id, diary_date),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE user_insights (
  insight_id   INT         AUTO_INCREMENT PRIMARY KEY,
  user_id      INT         NOT NULL,
  insight_date DATE        NOT NULL,
  content      TEXT        NOT NULL,
  tag          VARCHAR(50),
  tag_color    VARCHAR(20) NOT NULL DEFAULT '#29ABE2',
  created_at   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
