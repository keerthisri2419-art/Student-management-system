CREATE DATABASE IF NOT EXISTS student_db;
USE student_db;

CREATE TABLE IF NOT EXISTS students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  roll_no     VARCHAR(20)  NOT NULL UNIQUE,
  first_name  VARCHAR(60)  NOT NULL,
  last_name   VARCHAR(60)  NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  phone       VARCHAR(15),
  course      VARCHAR(80)  NOT NULL,
  year        TINYINT      NOT NULL,
  dob         DATE,
  address     VARCHAR(255),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_course (course)
);

INSERT INTO students (roll_no, first_name, last_name, email, phone, course, year, dob, address) VALUES
('CS2301', 'Arun',  'Kumar',   'arun.kumar@example.com',  '9876543210', 'B.Sc Computer Science', 3, '2005-03-14', 'Chennai'),
('DS2302', 'Meena', 'Raj',     'meena.raj@example.com',   '9123456780', 'B.Sc Data Science',     2, '2006-07-22', 'Tambaram'),
('CS2303', 'Karthik','Selvam', 'karthik.s@example.com',   '9988776655', 'B.Sc Computer Science', 1, '2007-01-09', 'Adyar');
