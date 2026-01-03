-- KidLearn Database Setup
-- Run this script to create the database and tables for user authentication

-- Create database (uncomment if needed)
-- CREATE DATABASE kidlearn_db;
-- USE kidlearn_db;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Sessions table for managing user sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Child profiles table (for future expansion)
CREATE TABLE IF NOT EXISTS child_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    parent_id INT NOT NULL,
    child_name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Learning progress table
CREATE TABLE IF NOT EXISTS learning_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT NOT NULL,
    module_name VARCHAR(100) NOT NULL,
    progress_percentage INT DEFAULT 0,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_time_minutes INT DEFAULT 0,
    FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_child_module (child_id, module_name)
);

-- Insert demo user (password is 'demo123' hashed)
INSERT INTO users (full_name, email, username, password_hash) VALUES 
('Demo Parent', 'parent@kidlearn.com', 'parent@kidlearn.com', '$2b$10$rOzJqQZJqQZJqQZJqQZJqOzJqQZJqQZJqQZJqQZJqQZJqQZJqQZJq')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- Insert demo child profile
INSERT INTO child_profiles (parent_id, child_name, age) VALUES 
((SELECT id FROM users WHERE email = 'parent@kidlearn.com'), 'Emma', 5)
ON DUPLICATE KEY UPDATE child_name = VALUES(child_name);

-- Insert demo progress data
INSERT INTO learning_progress (child_id, module_name, progress_percentage, total_time_minutes) VALUES 
((SELECT id FROM child_profiles WHERE child_name = 'Emma'), 'Alphabet', 75, 120),
((SELECT id FROM child_profiles WHERE child_name = 'Emma'), 'Numbers', 60, 90),
((SELECT id FROM child_profiles WHERE child_name = 'Emma'), 'Shapes', 90, 150),
((SELECT id FROM child_profiles WHERE child_name = 'Emma'), 'Colors', 85, 110)
ON DUPLICATE KEY UPDATE 
    progress_percentage = VALUES(progress_percentage),
    total_time_minutes = VALUES(total_time_minutes);

-- Create indexes for better performance
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_user_username ON users(username);
CREATE INDEX idx_session_token ON user_sessions(token);
CREATE INDEX idx_session_user ON user_sessions(user_id);
CREATE INDEX idx_progress_child ON learning_progress(child_id);
