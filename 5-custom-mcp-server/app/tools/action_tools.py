from app.db_connectors.postgres_conn import pg_db
from app.db_connectors.neo4j_conn import neo4j_db

async def assign_employee_to_project_logic(emp_code: str, project_name: str, assigned_role: str = "Developer") -> str:
    """
    Assigns an employee to a project in PostgreSQL and syncs the relationship in Neo4j Graph.
    """
    # 1. Fetch Employee from PostgreSQL
    emp_rows = await pg_db.fetch_all("SELECT id, full_name, status FROM employees WHERE UPPER(emp_code) = UPPER($1)", emp_code)
    if not emp_rows:
        return f"Error: Employee '{emp_code}' does not exist."
    emp = emp_rows[0]

    if emp["status"] == "ON_LEAVE":
        return f"Action Blocked: {emp['full_name']} ({emp_code}) is currently ON_LEAVE and cannot be assigned."

    # 2. Fetch Project from PostgreSQL
    proj_rows = await pg_db.fetch_all("SELECT id, project_code, project_name FROM projects WHERE LOWER(project_name) LIKE LOWER($1)", f"%{project_name}%")
    if not proj_rows:
        return f"Error: Project '{project_name}' not found."
    proj = proj_rows[0]

    # 3. Insert Assignment & Update Status in PostgreSQL
    await pg_db.execute(
        """
        INSERT INTO project_assignments (employee_id, project_id, assigned_role)
        VALUES ($1, $2, $3)
        ON CONFLICT (employee_id, project_id) DO UPDATE SET assigned_role = EXCLUDED.assigned_role
        """,
        emp["id"], proj["id"], assigned_role
    )
    await pg_db.execute("UPDATE employees SET status = 'BUSY' WHERE id = $1", emp["id"])

    # 4. Sync Relationship in Neo4j Graph
    cypher_sync = """
    MATCH (e:Employee {emp_code: $emp_code})
    MATCH (p:Project {project_code: $project_code})
    SET e.status = 'BUSY'
    MERGE (e)-[r:WORKS_ON]->(p)
    SET r.role = $assigned_role
    """
    await neo4j_db.execute_query(cypher_sync, {
        "emp_code": emp_code.upper(),
        "project_code": proj["project_code"],
        "assigned_role": assigned_role
    })

    return f"Success: {emp['full_name']} ({emp_code}) has been assigned to '{proj['project_name']}' as {assigned_role}. Both PostgreSQL and Neo4j Graph are updated."
