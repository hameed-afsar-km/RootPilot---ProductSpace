from fastapi import APIRouter
from pydantic import BaseModel
from services.agent_orchestrator import get_agent_statuses, run_agent_pipeline, reset_agents
from services.simulation_engine import store
import asyncio

router = APIRouter(prefix="/api/agents", tags=["agents"])


@router.get("/status")
def get_agents():
    return {"agents": get_agent_statuses()}


@router.post("/analyze")
async def trigger_analysis():
    scenario = store.active_scenario
    if not scenario:
        return {"error": "No active incident to analyze"}
    reset_agents()
    # Run in background and return immediately
    asyncio.create_task(run_agent_pipeline(scenario))
    return {"success": True, "message": "Agent pipeline started — polling /api/agents/status for progress"}
