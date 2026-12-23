from fastapi import FastAPI
from app.routers import employees, projects, leaves

app = FastAPI(title="HR Core Microservice (PostgreSQL + Neo4j Sync)", version="1.0.0")

app.include_router(employees.router)
app.include_router(projects.router)
app.include_router(leaves.router)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "hr-core-service"}
