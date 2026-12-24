from fastapi import APIRouter, HTTPException
from app.database.postgres import pg_db
from app.schemas.hr_schemas import LeaveRequestCreate

router = APIRouter(prefix="/api/v1/hr/leaves", tags=["Leaves"])

@router.get("/")
async def list_leaves():
    query = """
    SELECT l.id, e.emp_code, e.full_name, l.start_date, l.end_date, l.reason, l.status
    FROM leave_requests l
    JOIN employees e ON l.employee_id = e.id
    ORDER BY l.id DESC
    """
    rows = await pg_db.fetch_all(query)
    return {"leaves": rows}

@router.post("/")
async def apply_leave(leave: LeaveRequestCreate):
    emp = await pg_db.fetch_one("SELECT id, leave_balance FROM employees WHERE UPPER(emp_code) = UPPER($1)", leave.emp_code)
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    days = (leave.end_date - leave.start_date).days + 1
    if days <= 0:
        raise HTTPException(status_code=400, detail="End date must be after start date")
    if emp["leave_balance"] < days:
        raise HTTPException(status_code=400, detail="Insufficient leave balance")

    await pg_db.execute(
        "INSERT INTO leave_requests (employee_id, start_date, end_date, reason, status) VALUES ($1, $2, $3, $4, 'APPROVED')",
        emp["id"], leave.start_date, leave.end_date, leave.reason
    )
    await pg_db.execute(
        "UPDATE employees SET leave_balance = leave_balance - $1, status = 'ON_LEAVE' WHERE id = $2",
        days, emp["id"]
    )
    return {"message": f"Leave approved for {days} days."}

@router.put("/{leave_id}/approve")
async def approve_leave(leave_id: int):
    updated = await pg_db.fetch_one(
        "UPDATE leave_requests SET status='APPROVED' WHERE id=$1 RETURNING *",
        leave_id
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return {"message": "Leave approved", "data": updated}

@router.delete("/{leave_id}")
async def delete_leave(leave_id: int):
    existing = await pg_db.fetch_one("SELECT id FROM leave_requests WHERE id=$1", leave_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Leave request not found")
    await pg_db.execute("DELETE FROM leave_requests WHERE id=$1", leave_id)
    return {"message": "Leave request deleted"}
