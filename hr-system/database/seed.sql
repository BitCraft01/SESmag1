INSERT INTO roles (name) VALUES
('employee'),
('manager'),
('admin');

INSERT INTO departments (name) VALUES
('Engineering'),
('Human Resources'),
('Finance'),
('Marketing');

INSERT INTO users (first_name, last_name, email, password_hash, role_id, department_id)
VALUES
('Ava', 'Johnson', 'ava@company.com', '$2b$10$examplehash1', 1, 1),
('Marcus', 'Lee', 'marcus@company.com', '$2b$10$examplehash2', 2, 1),
('Nina', 'Patel', 'nina@company.com', '$2b$10$examplehash3', 3, 2);

INSERT INTO profiles (
    user_id, phone, address, bio, skills, emergency_contact_name, emergency_contact_phone,
    public_email, public_phone, public_bio
)
VALUES
(1, '555-111-2222', '12 Main St', 'Front-end developer', 'React, CSS, UX', 'John Johnson', '555-000-9999', true, false, true),
(2, '555-333-4444', '25 Oak Ave', 'Engineering manager', 'Leadership, Node.js, PostgreSQL', 'Sarah Lee', '555-123-4567', true, true, true),
(3, '555-777-8888', '88 Pine Rd', 'HR administrator', 'Compliance, onboarding', 'Rita Patel', '555-444-2222', false, false, true);

INSERT INTO manager_employee (manager_id, employee_id)
VALUES
(2, 1);