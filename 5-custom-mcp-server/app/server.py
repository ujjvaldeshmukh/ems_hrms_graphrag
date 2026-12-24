import uvicorn
from mcp.server.fastmcp import FastMCP
from mcp.server.transport_security import TransportSecuritySettings
from app.tools.graph_tools import search_talent_graph_logic
from app.tools.hr_sql_tools import check_leave_balance_logic
from app.tools.action_tools import assign_employee_to_project_logic

# Docker container hostname (custom-mcp-server) ko allow karne ke liye security settings:
security_settings = TransportSecuritySettings(
    enable_dns_rebinding_protection=False
)

# Initialize Custom FastMCP Server
mcp = FastMCP(
    "HRMS-Talent-Graph-MCP-Server",
    transport_security=security_settings
)

@mcp.tool()
async def search_talent_graph(skill_name: str, only_available: bool = True) -> str:
    """
    Search the Neo4j Talent Knowledge Graph to find employees with a specific skill (e.g., FastAPI, Angular, Python).
    Set only_available=True to filter for employees who are currently free/available.
    """
    return await search_talent_graph_logic(skill_name, only_available)

@mcp.tool()
async def check_leave_balance(emp_code: str) -> str:
    """
    Check an employee's remaining leave balance and current work status (AVAILABLE, BUSY, ON_LEAVE) using their emp_code (e.g., EMP001).
    """
    return await check_leave_balance_logic(emp_code)

@mcp.tool()
async def assign_employee_to_project(emp_code: str, project_name: str, assigned_role: str = "Developer") -> str:
    """
    Assign an employee (by emp_code) to a project (by project_name) with a specific role.
    Automatically updates both PostgreSQL and Neo4j Graph databases.
    """
    return await assign_employee_to_project_logic(emp_code, project_name, assigned_role)

if __name__ == "__main__":
    app = mcp.sse_app()
    uvicorn.run(app, host="0.0.0.0", port=8003)
