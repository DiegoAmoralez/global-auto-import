-- PKMOTORS CMS + leads for HB.BY Plesk (MySQL 8 / MariaDB 10.5+)
-- Import via Plesk → Databases → phpMyAdmin / Import
--
-- Telegram lead delivery secrets are NOT stored in MySQL.
-- Configure in httpdocs/api/config.php (see config.example.php):
--   telegram_bot_token  — required (from @BotFather)
--   telegram_chat_id    — optional; if empty, open the bot and press Start (/start)
-- CMS «Заявки с форм» may store an optional chat_id in siteSettings.leadsTelegram.
--
-- DEPLOY GUARD: safe to re-run (CREATE IF NOT EXISTS / ON DUPLICATE KEY for admin).
-- NEVER DROP, TRUNCATE, or DELETE FROM cms_content on deploy/update — that wipes prod CMS.
-- First-visit seed is insert-only via api/content.php (INSERT IGNORE); it never overwrites.

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS cms_content (
  id VARCHAR(32) NOT NULL PRIMARY KEY DEFAULT 'main',
  content LONGTEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  username VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'editor', 'viewer') NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY cms_users_username_uq (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_sessions (
  token CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT cms_sessions_user_fk FOREIGN KEY (user_id) REFERENCES cms_users(id) ON DELETE CASCADE,
  KEY cms_sessions_user_idx (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_leads (
  id CHAR(36) NOT NULL PRIMARY KEY,
  source VARCHAR(64) NOT NULL,
  contact LONGTEXT NOT NULL,
  context LONGTEXT NOT NULL,
  page_url VARCHAR(500) NULL,
  recipient_email VARCHAR(160) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY cms_leads_created_at_idx (created_at),
  KEY cms_leads_source_idx (source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default admin: username malukalo / password malukalo — CHANGE after first login
INSERT INTO cms_users (id, name, username, password_hash, role)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Главный администратор',
  'malukalo',
  '$2b$10$3bs4eNfvQjgyHWa4S./O7.K7hM.1u3Tl4hFO2xFH9cqexc7UvKhkW',
  'admin'
) ON DUPLICATE KEY UPDATE username = VALUES(username);
