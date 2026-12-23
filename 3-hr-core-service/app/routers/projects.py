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
