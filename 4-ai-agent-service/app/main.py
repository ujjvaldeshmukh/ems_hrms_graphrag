from fastapi import FastAPI
from app.routers import agent_chat

app = FastAPI(title="HRMS AI Agent & Graph RAG Service", version="1.0.0")

app.include_router(agent_chat.router)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-agent-service"}
