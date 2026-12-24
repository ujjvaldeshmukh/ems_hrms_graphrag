import os
import httpx
from fastapi import APIRouter, Request, Response

router = APIRouter(prefix="/api/v1/hr", tags=["HR Core Gateway Proxy"])
HR_SERVICE_URL = os.getenv("HR_CORE_SERVICE_URL", "http://hr-core-service:8001")

@router.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy_hr_requests(path: str, request: Request):
    clean_path = path.strip("/")
    # Sirf root collection (employees, projects, leaves) par trailing slash lagayein, ID wale paths par nahi
    if clean_path in ["employees", "projects", "leaves"]:
        target_url = f"{HR_SERVICE_URL}/api/v1/hr/{clean_path}/"
    else:
        target_url = f"{HR_SERVICE_URL}/api/v1/hr/{clean_path}"

    body = await request.body()
    query_params = dict(request.query_params)

    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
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
