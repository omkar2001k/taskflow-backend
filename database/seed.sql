-- =============================================================================
-- TaskFlow Seed Data Script
-- Initial data for development & testing
-- Password for all seed users: "password123"
-- Bcrypt Hash: $2a$10$lMLyL6KPb0PGZKMWyb6fTucv5kgXPW3Q35yo4WU6z9HX83TOcNoIe
-- =============================================================================

USE taskflow_db;

-- 1. Clear existing seed data (Order matters due to Foreign Keys)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE tasks;
TRUNCATE TABLE refresh_tokens;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 2. Insert Seed Users
-- Password for all users below is: password123
INSERT INTO users (id, name, email, password_hash, avatar_url) VALUES
(1, 'Sarah Jenkins', 'sarah.j@taskflow.dev', '$2a$10$lMLyL6KPb0PGZKMWyb6fTucv5kgXPW3Q35yo4WU6z9HX83TOcNoIe', 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=6366f1&color=fff'),
(2, 'Alex Rivera', 'alex.r@taskflow.dev', '$2a$10$lMLyL6KPb0PGZKMWyb6fTucv5kgXPW3Q35yo4WU6z9HX83TOcNoIe', 'https://ui-avatars.com/api/?name=Alex+Rivera&background=10b981&color=fff'),
(3, 'David Chen', 'david.c@taskflow.dev', '$2a$10$lMLyL6KPb0PGZKMWyb6fTucv5kgXPW3Q35yo4WU6z9HX83TOcNoIe', 'https://ui-avatars.com/api/?name=David+Chen&background=f59e0b&color=fff'),
(4, 'Emily Watson', 'emily.w@taskflow.dev', '$2a$10$lMLyL6KPb0PGZKMWyb6fTucv5kgXPW3Q35yo4WU6z9HX83TOcNoIe', 'https://ui-avatars.com/api/?name=Emily+Watson&background=ec4899&color=fff');

-- 3. Insert Initial Tasks
INSERT INTO tasks (title, description, status, created_by, assignee_id, due_date) VALUES
('Design Auth Flow Wireframes', 'Create Figma mockups for Flutter login, signup, and token refresh screens.', 'DONE', 1, 2, DATE_ADD(NOW(), INTERVAL 2 DAY)),
('Implement MySQL Connection Pool', 'Setup node-mysql2 pool with promises, health check endpoints, and prepared statements.', 'IN_PROGRESS', 1, 1, DATE_ADD(NOW(), INTERVAL 1 DAY)),
('Develop Task CRUD REST APIs', 'Build express controllers, services, and route handlers for task management.', 'TODO', 2, 3, DATE_ADD(NOW(), INTERVAL 5 DAY)),
('Build Flutter Provider State Management', 'Integrate Dio interceptor for access token refresh and Provider state handling.', 'TODO', 3, 4, DATE_ADD(NOW(), INTERVAL 7 DAY)),
('Write Unit & Integration Tests', 'Ensure 80%+ test coverage across JWT authentication and task authorization logic.', 'TODO', 1, 1, DATE_ADD(NOW(), INTERVAL 10 DAY));
