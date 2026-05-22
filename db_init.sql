-- University Management System - Database Init
-- Run this file against your existing `university` database

USE university;

-- ─────────────────────────────
-- DEPARTMENTS
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  code        VARCHAR(10)  NOT NULL UNIQUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────
-- STUDENTS
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(50)  NOT NULL,
  last_name     VARCHAR(50)  NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  phone         VARCHAR(20),
  department_id INT,
  enroll_year   YEAR         NOT NULL,
  status        ENUM('active','inactive','graduated') DEFAULT 'active',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- ─────────────────────────────
-- PROFESSORS
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS professors (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(50)  NOT NULL,
  last_name     VARCHAR(50)  NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  phone         VARCHAR(20),
  department_id INT,
  specialization VARCHAR(100),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- ─────────────────────────────
-- COURSES
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS courses (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  code          VARCHAR(20)  NOT NULL UNIQUE,
  credits       INT          NOT NULL DEFAULT 3,
  department_id INT,
  professor_id  INT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (professor_id)  REFERENCES professors(id)  ON DELETE SET NULL
);

-- ─────────────────────────────
-- ENROLLMENTS
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS enrollments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT NOT NULL,
  course_id   INT NOT NULL,
  grade       DECIMAL(5,2),
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_enroll (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id)  REFERENCES courses(id)  ON DELETE CASCADE
);

-- ─────────────────────────────
-- SEED DATA
-- ─────────────────────────────
INSERT IGNORE INTO departments (name, code) VALUES
  ('Computer Science',  'CS'),
  ('Mathematics',       'MATH'),
  ('Physics',           'PHYS'),
  ('Business Administration', 'BUS');

INSERT IGNORE INTO professors (first_name, last_name, email, department_id, specialization) VALUES
  ('Ahmed', 'younis', 'ahmed.younis@university.edu', 1, 'Artificial Intelligence'),
  ('Khalid',   'Elwazan',   'khalid.elwazan@university.edu',   2, 'Linear Algebra'),
  ('Ahmed', 'Moustafa',   'ahmed.moustafa@university.edu',  3, 'Quantum Mechanics');

INSERT IGNORE INTO students (first_name, last_name, email, department_id, enroll_year) VALUES
  ('Saleh',  'Elsayed',   'saleh.elsayed@student.edu',   1, 2023),
  ('Mazne',  'Adel', 'mazne.adel@student.edu', 2, 2022),
  ('Ahmed',  'Tarek', 'ahmed.tarek@student.edu', 1, 2024);

INSERT IGNORE INTO courses (name, code, credits, department_id, professor_id) VALUES
  ('Intro to Programming', 'CS101', 3, 1, 1),
  ('Calculus I',           'MATH101', 4, 2, 2),
  ('Quantum Physics',      'PHYS301', 3, 3, 3);
