import os
import jwt
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware

JWT_SECRET = os.getenv("JWT_SECRET_KEY", "super_secret_jwt_key_for_hrms_2026")
JWT_ALGO = os.getenv("JWT_ALGORITHM", "HS256")

class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Allow health check and docs without token
        if request.url.path in ["/health", "/docs", "/openapi.json"]:
            return await call_next(request)

        auth_header = request.headers.get("Authorization")
        
        # For local testing convenience, allow requests if 'X-Demo-Mode: true' header is passed
        if request.headers.get("X-Demo-Mode") == "true":
            return await call_next(request)

        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

        token = auth_header.split(" ")[1]
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
            request.state.user = payload
        except jwt.PyJWTError:
            raise HTTPException(status_code=401, detail="Invalid or expired JWT token")

        return await call_next(request)
