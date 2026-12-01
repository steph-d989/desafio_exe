
-- ==========================================
-- TALENTFLOW - DATABASE SCHEMA
-- Version 1.0
-- ==========================================

CREATE DATABASE IF NOT EXISTS talentflow
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE talentflow;

-- 1. ROLES

CREATE TABLE IF NOT EXISTS role (
    id_role INT AUTO_INCREMENT PRIMARY KEY,
    name_role VARCHAR(100) NOT NULL UNIQUE
);

-- 2. ESTADOS

CREATE TABLE IF NOT EXISTS status (
    id_status INT AUTO_INCREMENT PRIMARY KEY,
    name_status VARCHAR(100) NOT NULL UNIQUE
);

-- 3. EVALUACIONES

CREATE TABLE IF NOT EXISTS assessment (
    id_assessment INT AUTO_INCREMENT PRIMARY KEY,
    name_assessment VARCHAR(150) NOT NULL UNIQUE
);

-- 4. PERSONAL

CREATE TABLE IF NOT EXISTS staff (
    id_staff INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    id_role INT NOT NULL,
    logged BOOLEAN NOT NULL DEFAULT FALSE,
    last_logged_date DATETIME DEFAULT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_staff_role
        FOREIGN KEY (id_role)
        REFERENCES role(id_role)
        ON DELETE RESTRICT
);

-- 5. CANDIDATOS

CREATE TABLE IF NOT EXISTS candidate (
    id_candidate INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    gender VARCHAR(50),
    id_status INT NOT NULL DEFAULT 1,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    logged BOOLEAN NOT NULL DEFAULT FALSE,
    last_logged_date DATETIME DEFAULT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_candidate_status
        FOREIGN KEY (id_status)
        REFERENCES status(id_status)
        ON DELETE RESTRICT
);

-- 6. FORMULARIOS

CREATE TABLE IF NOT EXISTS form (
    id_form INT AUTO_INCREMENT PRIMARY KEY,
    id_candidate INT NOT NULL,
    academic_degree VARCHAR(255),
    average_grade DECIMAL(4,2),
    languages TEXT,
    experience TEXT,
    about_you TEXT,

    CONSTRAINT chk_average_grade
        CHECK (average_grade BETWEEN 0 AND 10),

    CONSTRAINT fk_form_candidate
        FOREIGN KEY (id_candidate)
        REFERENCES candidate(id_candidate)
        ON DELETE CASCADE
);

-- 7. CALIFICACIONES Y COMPETENCIAS

CREATE TABLE IF NOT EXISTS grades_apt (
    id_grade INT AUTO_INCREMENT PRIMARY KEY,
    id_candidate INT NOT NULL,

    professionality INT,
    domain INT,
    resilience INT,
    social_hab INT,
    leadership INT,
    collaboration INT,
    commitment INT,
    initiative INT,

    id_assessment INT NOT NULL,
    assessment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    id_staff INT NOT NULL,
    feedback TEXT,

    CONSTRAINT fk_grades_candidate
        FOREIGN KEY (id_candidate)
        REFERENCES candidate(id_candidate)
        ON DELETE CASCADE,

    CONSTRAINT fk_grades_assessment
        FOREIGN KEY (id_assessment)
        REFERENCES assessment(id_assessment)
        ON DELETE RESTRICT,

    CONSTRAINT fk_grades_staff
        FOREIGN KEY (id_staff)
        REFERENCES staff(id_staff)
        ON DELETE RESTRICT
);
