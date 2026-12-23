-- 1. Employees Table
CREATE TABLE IF NOT EXISTS employees (
    id SERIAL PRIMARY KEY,
    emp_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    experience_years INT DEFAULT 1,
    skills TEXT[] NOT NULL,
    status VARCHAR(20) DEFAULT 'AVAILABLE', -- AVAILABLE, BUSY, ON_LEAVE
    leave_balance INT DEFAULT 15,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    project_code VARCHAR(20) UNIQUE NOT NULL,
    project_name VARCHAR(100) NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, PLANNING, COMPLETED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Project Assignments Table
CREATE TABLE IF NOT EXISTS project_assignments (
    id SERIAL PRIMARY KEY,
    employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
    project_id INT REFERENCES projects(id) ON DELETE CASCADE,
    assigned_role VARCHAR(100),
    assigned_date DATE DEFAULT CURRENT_DATE,
    UNIQUE(employee_id, project_id)
);

-- 4. Leave Requests Table
CREATE TABLE IF NOT EXISTS leave_requests (
    id SERIAL PRIMARY KEY,
    employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'APPROVED' -- PENDING, APPROVED, REJECTED
);

-- ==========================================
-- SEED INITIAL DATA (Test Data for HRMS)
-- ==========================================
INSERT INTO employees (emp_code, full_name, email, role, department, experience_years, skills, status, leave_balance)
VALUES 
('EMP001', 'Rahul Sharma', 'rahul@company.com', 'Senior Backend Developer', 'Engineering', 5, ARRAY['Python', 'FastAPI', 'PostgreSQL', 'Neo4j'], 'AVAILABLE', 14),
('EMP002', 'Priya Verma', 'priya@company.com', 'Full Stack Developer', 'Engineering', 4, ARRAY['Angular', 'TypeScript', 'Python', 'FastAPI'], 'AVAILABLE', 12),
('EMP003', 'Amit Patel', 'amit@company.com', 'AI Architect', 'AI Research', 7, ARRAY['Python', 'LangChain', 'PyTorch', 'Neo4j'], 'BUSY', 8),
('EMP004', 'Sneha Gupta', 'sneha@company.com', 'Frontend Engineer', 'Engineering', 3, ARRAY['Angular', 'RxJS', 'TailwindCSS'], 'ON_LEAVE', 10)
ON CONFLICT (emp_code) DO NOTHING;

INSERT INTO projects (project_code, project_name, client_name, status)
VALUES 
('PRJ01', 'Project Alpha', 'FinTech Corp', 'PLANNING'),
('PRJ02', 'Enterprise Graph AI', 'Global Bank', 'ACTIVE')
ON CONFLICT (project_code) DO NOTHING;

INSERT INTO project_assignments (employee_id, project_id, assigned_role)
VALUES 
(3, 2, 'Lead AI Architect')
ON CONFLICT DO NOTHING;
