// 1. Create Constraints for Unique Nodes
CREATE CONSTRAINT emp_code_unique IF NOT EXISTS FOR (e:Employee) REQUIRE e.emp_code IS UNIQUE;
CREATE CONSTRAINT skill_name_unique IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE;
CREATE CONSTRAINT proj_code_unique IF NOT EXISTS FOR (p:Project) REQUIRE p.project_code IS UNIQUE;

// 2. Create Employee Nodes
MERGE (e1:Employee {emp_code: 'EMP001', name: 'Rahul Sharma', role: 'Senior Backend Developer', department: 'Engineering', experience: 5, status: 'AVAILABLE'})
MERGE (e2:Employee {emp_code: 'EMP002', name: 'Priya Verma', role: 'Full Stack Developer', department: 'Engineering', experience: 4, status: 'AVAILABLE'})
MERGE (e3:Employee {emp_code: 'EMP003', name: 'Amit Patel', role: 'AI Architect', department: 'AI Research', experience: 7, status: 'BUSY'})
MERGE (e4:Employee {emp_code: 'EMP004', name: 'Sneha Gupta', role: 'Frontend Engineer', department: 'Engineering', experience: 3, status: 'ON_LEAVE'})

// 3. Create Skill Nodes
MERGE (s_py:Skill {name: 'Python'})
MERGE (s_fa:Skill {name: 'FastAPI'})
MERGE (s_pg:Skill {name: 'PostgreSQL'})
MERGE (s_n4:Skill {name: 'Neo4j'})
MERGE (s_ng:Skill {name: 'Angular'})
MERGE (s_ts:Skill {name: 'TypeScript'})
MERGE (s_lc:Skill {name: 'LangChain'})

// 4. Create Project Nodes
MERGE (p1:Project {project_code: 'PRJ01', name: 'Project Alpha', client: 'FinTech Corp', status: 'PLANNING'})
MERGE (p2:Project {project_code: 'PRJ02', name: 'Enterprise Graph AI', client: 'Global Bank', status: 'ACTIVE'})

// 5. Connect Employees with Skills (HAS_SKILL)
MERGE (e1)-[:HAS_SKILL {level: 'Expert'}]->(s_py)
MERGE (e1)-[:HAS_SKILL {level: 'Expert'}]->(s_fa)
MERGE (e1)-[:HAS_SKILL {level: 'Advanced'}]->(s_pg)
MERGE (e1)-[:HAS_SKILL {level: 'Intermediate'}]->(s_n4)

MERGE (e2)-[:HAS_SKILL {level: 'Expert'}]->(s_ng)
MERGE (e2)-[:HAS_SKILL {level: 'Expert'}]->(s_ts)
MERGE (e2)-[:HAS_SKILL {level: 'Intermediate'}]->(s_fa)

MERGE (e3)-[:HAS_SKILL {level: 'Expert'}]->(s_py)
MERGE (e3)-[:HAS_SKILL {level: 'Expert'}]->(s_lc)
MERGE (e3)-[:HAS_SKILL {level: 'Expert'}]->(s_n4)

MERGE (e4)-[:HAS_SKILL {level: 'Expert'}]->(s_ng)

// 6. Connect Reporting Hierarchy & Projects
MERGE (e1)-[:REPORTS_TO]->(e3)
MERGE (e2)-[:REPORTS_TO]->(e1)
MERGE (e4)-[:REPORTS_TO]->(e2)
MERGE (e3)-[:WORKS_ON {role: 'Lead AI Architect'}]->(p2);
