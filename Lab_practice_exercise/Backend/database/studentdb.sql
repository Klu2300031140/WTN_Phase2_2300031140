CREATE DATABASE IF NOT EXISTS studentdb;
USE studentdb;

CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(120) NOT NULL,
    department VARCHAR(80) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    marks DECIMAL(5,2) NOT NULL
);

INSERT INTO students (student_name, department, email, marks) VALUES
('Rahul', 'CSE', 'rahul@example.com', 85.00),
('Priya', 'ECE', 'priya@example.com', 91.00),
('Asha', 'CSE', 'asha@example.com', 88.50);
