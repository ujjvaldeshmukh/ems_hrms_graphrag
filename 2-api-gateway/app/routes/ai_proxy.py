import os
import httpx
from fastapi import APIRouter, Request, Response

router = APIRouter(prefix="/api/v1/ai", tags=["AI Gateway Proxy"])
AI_SERVICE_URL = os.getenv("AI_AGENT_SERVICE_URL", "http://ai-agent-service:8002")

@router.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy_ai_requests(path: str, request: Request):
    clean_path = path.strip("/")
    target_url = f"{AI_SERVICE_URL}/api/v1/ai/{clean_path}"
    body = await request.body()
    query_params = dict(request.query_params)

    async with httpx.AsyncClient(timeout=60.0, follow_redirects=True) as client:
        resp = await client.request(
            method=request.method,
            url=target_url,
            params=query_params,
            content=body,
            headers={"Content-Type": "application/json"}
        )
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            media_type="application/json"
        )
