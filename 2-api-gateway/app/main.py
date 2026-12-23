from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.middleware.auth_middleware import AuthMiddleware
from app.routes import ai_proxy, hr_proxy

app = FastAPI(title="HRMS Enterprise API Gateway", version="1.0.0")

# Allow Angular Frontend (Port 4200)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(AuthMiddleware)

app.include_router(ai_proxy.router)
app.include_router(hr_proxy.router)

@app.get("/health")
async def gateway_health():
    return {"status": "healthy", "service": "api-gateway"}
