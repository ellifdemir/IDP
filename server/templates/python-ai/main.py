"""
{{SERVICE_NAME}}
{{DESCRIPTION}}
"""

import asyncio
import os
from fastapi import FastAPI
from redis import Redis

app = FastAPI(title="{{SERVICE_NAME}}")
redis_client = Redis(host=os.getenv("REDIS_HOST", "localhost"), port=6379, db=0)

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/api/status")
async def status():
    return {
        "status": "running",
        "service": "{{SERVICE_NAME}}",
        "description": "{{DESCRIPTION}}"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
