import os
import httpx
from fastapi import APIRouter, Request, Response

router = APIRouter(prefix="/api/v1/hr", tags=["HR Core Gateway Proxy"])
HR_SERVICE_URL = os.getenv("HR_CORE_SERVICE_URL", "http://hr-core-service:8001")

@router.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy_hr_requests(path: str, request: Request):
    target_url = f"{HR_SERVICE_URL}/api/v1/hr/{path}"
    body = await request.body()
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.request(
            method=request.method,
            url=target_url,
            content=body,
            headers={"Content-Type": "application/json"}
        )
        return Response(content=resp.content, status_code=resp.status_code, media_type="application/json")
