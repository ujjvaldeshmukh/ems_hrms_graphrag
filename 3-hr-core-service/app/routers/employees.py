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
        await neo4j_sync.sync_employee_node(new_emp)
        return {"message": "Employee created in PostgreSQL and synced to Neo4j Graph", "data": new_emp}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to create employee: {str(e)}")

@router.put("/{emp_id}")
async def update_employee(emp_id: int, emp: EmployeeCreate):
    query = """
    UPDATE employees
    SET emp_code=$1, full_name=$2, email=$3, role=$4, department=$5,
        experience_years=$6, skills=$7, status=$8, leave_balance=$9
    WHERE id=$10
    RETURNING *
    """
    updated = await pg_db.fetch_one(
        query,
        emp.emp_code.upper(),
        emp.full_name,
        emp.email,
        emp.role,
        emp.department,
        emp.experience_years,
        emp.skills,
        emp.status.upper(),
        emp.leave_balance,
        emp_id
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Employee not found")
    await neo4j_sync.sync_employee_node(updated)
    return {"message": "Employee updated", "data": updated}

@router.delete("/{emp_id}")
async def delete_employee(emp_id: int):
    existing = await pg_db.fetch_one("SELECT id FROM employees WHERE id=$1", emp_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Employee not found")
    await pg_db.execute("DELETE FROM employees WHERE id=$1", emp_id)
    return {"message": "Employee deleted successfully"}
