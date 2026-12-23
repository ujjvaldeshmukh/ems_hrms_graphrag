from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.core.mcp_client import run_hr_agent

router = APIRouter(prefix="/api/v1/ai", tags=["AI HR Agent"])

class ChatRequest(BaseModel):
    query: str

class ChatResponse(BaseModel):
    reply: str

@router.post("/hr-agent", response_model=ChatResponse)
async def chat_with_hr_agent(request: ChatRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
    
    try:
        ai_reply = await run_hr_agent(request.query)
        return ChatResponse(reply=ai_reply)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Agent Error: {str(e)}")
