import uuid
import random
from datetime import datetime, timedelta
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import asyncio
import json
from services.log_generator import generate_log_batch, generate_historical_logs

router = APIRouter(prefix="/api/logs", tags=["logs"])


@router.get("")
def get_logs(limit: int = 100, level: str = None, service: str = None, search: str = None):
    logs = generate_historical_logs(limit)
    if level:
        logs = [l for l in logs if l["level"] == level.upper()]
    if service:
        logs = [l for l in logs if service.lower() in l["service"].lower()]
    if search:
        logs = [l for l in logs if search.lower() in l["message"].lower()]
    return {"logs": logs, "total": len(logs)}


@router.get("/stream")
async def stream_logs():
    async def event_generator():
        while True:
            batch = generate_log_batch(count=random.randint(1, 4))
            for log in batch:
                yield f"data: {json.dumps(log)}\n\n"
            await asyncio.sleep(random.uniform(0.4, 1.2))

    return StreamingResponse(event_generator(), media_type="text/event-stream",
                              headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
