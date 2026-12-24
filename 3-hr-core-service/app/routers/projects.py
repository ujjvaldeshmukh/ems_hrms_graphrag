from fastapi import APIRouter, HTTPException
from app.database.postgres import pg_db
from app.database.neo4j_sync import neo4j_sync
from app.schemas.hr_schemas import ProjectCreate

router = APIRouter(prefix="/api/v1/hr/projects", tags=["Projects"])

@router.get("/")
async def list_projects():
    rows = await pg_db.fetch_all("SELECT * FROM projects ORDER BY id ASC")
    return {"projects": rows}

@router.post("/")
async def create_project(proj: ProjectCreate):
    query = """
    INSERT INTO projects (project_code, project_name, client_name, status)
    VALUES ($1, $2, $3, $4)
    RETURNING *
    """
    try:
        new_proj = await pg_db.fetch_one(
            query,
            proj.project_code.upper(),
            proj.project_name,
            proj.client_name,
            proj.status.upper()
        )
        await neo4j_sync.sync_project_node(new_proj)
        return {"message": "Project created and synced to Neo4j Graph", "data": new_proj}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to create project: {str(e)}")

@router.put("/{project_id}")
async def update_project(project_id: int, proj: ProjectCreate):
    query = """
    UPDATE projects
    SET project_code=$1, project_name=$2, client_name=$3, status=$4
    WHERE id=$5
    RETURNING *
    """
    updated = await pg_db.fetch_one(
        query,
        proj.project_code.upper(),
        proj.project_name,
        proj.client_name,
        proj.status.upper(),
        project_id
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Project not found")
    await neo4j_sync.sync_project_node(updated)
    return {"message": "Project updated", "data": updated}

@router.delete("/{project_id}")
async def delete_project(project_id: int):
    existing = await pg_db.fetch_one("SELECT id FROM projects WHERE id=$1", project_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Project not found")
    await pg_db.execute("DELETE FROM projects WHERE id=$1", project_id)
    return {"message": "Project deleted successfully"}
