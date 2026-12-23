from fastapi import APIRouter, HTTPException
from app.database.postgres import pg_db
from app.database.neo4j_sync import neo4j_sync
from app.schemas.hr_schemas import EmployeeCreate

router = APIRouter(prefix="/api/v1/hr/employees", tags=["Employees"])

@router.get("/")
async def list_employees():
    rows = await pg_db.fetch_all("SELECT * FROM employees ORDER BY id ASC")
    return {"employees": rows}

@router.post("/")
async def create_employee(emp: EmployeeCreate):
    query = """
    INSERT INTO employees (emp_code, full_name, email, role, department, experience_years, skills, status, leave_balance)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
    """
    try:
        new_emp = await pg_db.fetch_one(
            query,
            emp.emp_code.upper(),
            emp.full_name,
            emp.email,
            emp.role,
            emp.department,
            emp.experience_years,
            emp.skills,
            emp.status.upper(),
            emp.leave_balance
        )
        # Automatically sync new employee & skills to Neo4j Graph
        await neo4j_sync.sync_employee_node(new_emp)
        return {"message": "Employee created in PostgreSQL and synced to Neo4j Graph", "data": new_emp}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to create employee: {str(e)}")
