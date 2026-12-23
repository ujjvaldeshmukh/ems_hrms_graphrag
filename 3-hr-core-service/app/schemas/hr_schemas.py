from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import date

class EmployeeCreate(BaseModel):
    emp_code: str
    full_name: str
    email: EmailStr
    role: str
    department: str
    experience_years: int = 1
    skills: List[str]
    status: str = "AVAILABLE"
    leave_balance: int = 15

class ProjectCreate(BaseModel):
    project_code: str
    project_name: str
    client_name: str
    status: str = "PLANNING"

class LeaveRequestCreate(BaseModel):
    emp_code: str
    start_date: date
    end_date: date
    reason: Optional[str] = "Personal Leave"
