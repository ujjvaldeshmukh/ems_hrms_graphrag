import os
from neo4j import AsyncGraphDatabase
from dotenv import load_dotenv

load_dotenv()

class Neo4jSyncService:
    def __init__(self):
        self.uri = os.getenv("NEO4J_URI", "bolt://neo4j-db:7687")
        self.user = os.getenv("NEO4J_USER", "neo4j")
        self.password = os.getenv("NEO4J_PASSWORD", "neo4j_secret_password")
        self.driver = AsyncGraphDatabase.driver(self.uri, auth=(self.user, self.password))

    async def sync_employee_node(self, emp_data: dict):
        """
        Creates or updates an Employee node and connects HAS_SKILL relationships in Neo4j.
        """
        cypher = """
        MERGE (e:Employee {emp_code: $emp_code})
        SET e.name = $full_name,
            e.role = $role,
            e.department = $department,
            e.experience = $experience_years,
            e.status = $status
        WITH e
        UNWIND $skills AS skill_name
        MERGE (s:Skill {name: skill_name})
        MERGE (e)-[:HAS_SKILL {level: 'Intermediate'}]->(s)
        """
        async with self.driver.session() as session:
            await session.run(cypher, {
                "emp_code": emp_data["emp_code"],
                "full_name": emp_data["full_name"],
                "role": emp_data["role"],
                "department": emp_data["department"],
                "experience_years": emp_data["experience_years"],
                "status": emp_data["status"],
                "skills": emp_data["skills"]
            })

    async def sync_project_node(self, proj_data: dict):
        """
        Creates or updates a Project node in Neo4j.
        """
        cypher = """
        MERGE (p:Project {project_code: $project_code})
        SET p.name = $project_name,
            p.client = $client_name,
            p.status = $status
        """
        async with self.driver.session() as session:
            await session.run(cypher, {
                "project_code": proj_data["project_code"],
                "project_name": proj_data["project_name"],
                "client_name": proj_data["client_name"],
                "status": proj_data["status"]
            })

neo4j_sync = Neo4jSyncService()
