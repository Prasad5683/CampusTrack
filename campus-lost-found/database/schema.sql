-- ============================================================
-- CAMPUS LOST & FOUND SYSTEM - Database Schema
-- MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_lost_found
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_lost_found;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    name                    VARCHAR(100) NOT NULL,
    email                   VARCHAR(255) NOT NULL UNIQUE,
    password                VARCHAR(255) NOT NULL,
    role                    ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    profile_image           VARCHAR(500),
    phone_number            VARCHAR(20),
    department              VARCHAR(100),
    student_id              VARCHAR(50),
    reputation_score        INT DEFAULT 0,
    is_active               BOOLEAN DEFAULT TRUE,
    is_email_verified       BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255),
    password_reset_token    VARCHAR(255),
    password_reset_expiry   DATETIME,
    created_at              DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role)
);

-- ============================================================
-- LOST ITEMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS lost_items (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    title               VARCHAR(255) NOT NULL,
    description         TEXT,
    category            ENUM('ELECTRONICS','BOOKS','CLOTHING','ACCESSORIES','DOCUMENTS',
                             'KEYS','WALLET','BAG','SPORTS','STATIONERY','JEWELRY','OTHER') NOT NULL,
    location            VARCHAR(255) NOT NULL,
    image_url           VARCHAR(500),
    additional_images   TEXT,
    status              ENUM('ACTIVE','CLAIMED','RESOLVED','EXPIRED','REMOVED') NOT NULL DEFAULT 'ACTIVE',
    date_lost           DATETIME,
    qr_code_url         TEXT,
    is_bookmarked       BOOLEAN DEFAULT FALSE,
    view_count          INT DEFAULT 0,
    created_by          BIGINT NOT NULL,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_lost_status (status),
    INDEX idx_lost_category (category),
    INDEX idx_lost_created_by (created_by),
    FULLTEXT INDEX ft_lost_search (title, description, location)
);

-- ============================================================
-- FOUND ITEMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS found_items (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    title               VARCHAR(255) NOT NULL,
    description         TEXT,
    category            ENUM('ELECTRONICS','BOOKS','CLOTHING','ACCESSORIES','DOCUMENTS',
                             'KEYS','WALLET','BAG','SPORTS','STATIONERY','JEWELRY','OTHER') NOT NULL,
    location            VARCHAR(255) NOT NULL,
    image_url           VARCHAR(500),
    additional_images   TEXT,
    status              ENUM('ACTIVE','CLAIMED','RESOLVED','EXPIRED','REMOVED') NOT NULL DEFAULT 'ACTIVE',
    date_found          DATETIME,
    storage_location    VARCHAR(255),
    qr_code_url         TEXT,
    view_count          INT DEFAULT 0,
    created_by          BIGINT NOT NULL,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_found_status (status),
    INDEX idx_found_category (category),
    INDEX idx_found_created_by (created_by),
    FULLTEXT INDEX ft_found_search (title, description, location)
);

-- ============================================================
-- CLAIMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS claims (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id             BIGINT NOT NULL,
    lost_item_id        BIGINT,
    found_item_id       BIGINT,
    claim_message       TEXT,
    proof_description   TEXT,
    proof_image_url     VARCHAR(500),
    status              ENUM('PENDING','APPROVED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
    admin_note          VARCHAR(500),
    resolved_at         DATETIME,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lost_item_id) REFERENCES lost_items(id) ON DELETE CASCADE,
    FOREIGN KEY (found_item_id) REFERENCES found_items(id) ON DELETE CASCADE,
    INDEX idx_claim_user (user_id),
    INDEX idx_claim_status (status)
);

-- ============================================================
-- MESSAGES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id           BIGINT NOT NULL,
    receiver_id         BIGINT NOT NULL,
    message             TEXT NOT NULL,
    is_read             BOOLEAN DEFAULT FALSE,
    message_type        ENUM('TEXT','IMAGE','SYSTEM') DEFAULT 'TEXT',
    attachment_url      VARCHAR(500),
    related_item_id     BIGINT,
    related_item_type   VARCHAR(20),
    timestamp           DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_msg_sender (sender_id),
    INDEX idx_msg_receiver (receiver_id),
    INDEX idx_msg_timestamp (timestamp)
);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id             BIGINT NOT NULL,
    title               VARCHAR(255) NOT NULL,
    message             TEXT NOT NULL,
    is_read             BOOLEAN DEFAULT FALSE,
    notification_type   ENUM('CLAIM_SUBMITTED','CLAIM_APPROVED','CLAIM_REJECTED',
                             'ITEM_MATCHED','NEW_MESSAGE','ITEM_FOUND','SYSTEM'),
    related_id          BIGINT,
    related_type        VARCHAR(50),
    action_url          VARCHAR(500),
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_read (is_read)
);

-- ============================================================
-- SEED DATA
-- NOTE: Admin and demo users are seeded automatically by
-- DataSeeder.java on application startup using the live
-- BCryptPasswordEncoder — no hardcoded hashes needed here.
--
-- Credentials:
--   Admin : admin@campus.edu  / admin1234
--   User  : demo@campus.edu   / demo1234
-- ============================================================
