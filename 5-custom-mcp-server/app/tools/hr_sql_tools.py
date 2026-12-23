from app.db_connectors.postgres_conn import pg_db

async def check_leave_balance_logic(emp_code: str) -> str:
    """
    Fetches leave balance and current status of an employee from PostgreSQL.
    """
    query = """
    SELECT emp_code, full_name, role, department, status, leave_balance
    FROM employees
    WHERE UPPER(emp_code) = UPPER($1)
    """
    rows = await pg_db.fetch_all(query, emp_code)
    
    if not rows:
        return f"Employee with code '{emp_code}' not found in HR database."
    
    emp = rows[0]
    return (
        f"HR Record for {emp['full_name']} ({emp['emp_code']}):\n"
        f"- Role: {emp['role']} ({emp['department']})\n"
        f"- Current Status: {emp['status']}\n"
        f"- Remaining Leave Balance: {emp['leave_balance']} days"
    )
