-- =====================================================
-- 宠物领养平台 MySQL 数据库表结构
-- =====================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS pet_adoption CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pet_adoption;

-- =====================================================
-- 用户表 (users)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar VARCHAR(500),
    role VARCHAR(20) NOT NULL COMMENT 'rescuer, adopter, admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 宠物表 (pets)
-- =====================================================
CREATE TABLE IF NOT EXISTS pets (
    id VARCHAR(36) PRIMARY KEY,
    rescuer_id VARCHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL COMMENT 'dog, cat, bird, other',
    breed VARCHAR(100),
    age INT NOT NULL COMMENT '月龄',
    gender VARCHAR(10) NOT NULL COMMENT 'male, female',
    description TEXT,
    images JSON COMMENT '多张图片URL',
    status VARCHAR(20) NOT NULL DEFAULT 'available' COMMENT 'available, pending, adopted',
    health VARCHAR(200),
    location VARCHAR(200) NOT NULL,
    fee INT DEFAULT 0 COMMENT '领养费用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pets_rescuer_id (rescuer_id),
    INDEX idx_pets_type (type),
    INDEX idx_pets_status (status),
    INDEX idx_pets_location (location),
    FOREIGN KEY (rescuer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 领养申请表 (adoption_applications)
-- =====================================================
CREATE TABLE IF NOT EXISTS adoption_applications (
    id VARCHAR(36) PRIMARY KEY,
    pet_id VARCHAR(36) NOT NULL,
    adopter_id VARCHAR(36) NOT NULL,
    reason TEXT NOT NULL,
    experience TEXT COMMENT '养宠经验',
    home_status VARCHAR(500) NOT NULL COMMENT '居住环境',
    contact VARCHAR(100) NOT NULL COMMENT '联系方式',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT 'pending, approved, rejected, cancelled, completed',
    reject_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_applications_pet_id (pet_id),
    INDEX idx_applications_adopter_id (adopter_id),
    INDEX idx_applications_status (status),
    UNIQUE KEY uk_pet_adopter (pet_id, adopter_id),
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    FOREIGN KEY (adopter_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
