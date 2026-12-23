from app.db_connectors.neo4j_conn import neo4j_db

async def search_talent_graph_logic(skill_name: str, only_available: bool = True) -> str:
    """
    Searches Neo4j Graph for employees possessing a specific skill and checks their availability.
    """
    status_filter = "AND e.status = 'AVAILABLE'" if only_available else ""
    
    cypher_query = f"""
    MATCH (e:Employee)-[r:HAS_SKILL]->(s:Skill)
    WHERE toLower(s.name) CONTAINS toLower($skill_name) {status_filter}
    OPTIONAL MATCH (e)-[:WORKS_ON]->(p:Project)
    RETURN e.emp_code AS emp_code,
           e.name AS name,
           e.role AS role,
           e.department AS department,
           e.status AS status,
           r.level AS skill_level,
           collect(p.name) AS current_projects
    """
    
    results = await neo4j_db.execute_query(cypher_query, {"skill_name": skill_name})
    
    if not results:
        return f"No employees found in the Knowledge Graph with skill '{skill_name}' (Available only: {only_available})."
    
    formatted_list = []
    for emp in results:
        projects = ", ".join(emp["current_projects"]) if emp["current_projects"] else "None"
        formatted_list.append(
            f"- {emp['name']} ({emp['emp_code']}): {emp['role']} | Skill Level: {emp['skill_level']} | Status: {emp['status']} | Current Projects: {projects}"
        )
    
    return "Talent Graph Search Results:\n" + "\n".join(formatted_list)
