import os
import jwt
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

JWT_SECRET = os.getenv("JWT_SECRET_KEY", "super_secret_jwt_key_for_hrms_2026")
JWT_ALGO = os.getenv("JWT_ALGORITHM", "HS256")
DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() == "true"

class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # 1. Preflight (OPTIONS) requests, health check aur docs ko bina token ke pass hone dein
        if request.method == "OPTIONS" or request.url.path in ["/health", "/docs", "/openapi.json"]:
            return await call_next(request)

        # 2. Local development / Demo mode mein dashboard ko seedhe chalne dein
        if DEMO_MODE or request.headers.get("X-Demo-Mode") == "true":
            return await call_next(request)

        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return JSONResponse(
                status_code=401,
                content={"detail": "Missing or invalid Authorization header"}
            )

        token = auth_header.split(" ")[1]
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
            request.state.user = payload
        except jwt.PyJWTError:
            return JSONResponse(
                status_code=401,
                content={"detail": "Invalid or expired JWT token"}
            )

        return await call_next(request)
