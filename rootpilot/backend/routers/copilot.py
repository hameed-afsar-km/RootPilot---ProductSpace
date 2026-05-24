from fastapi import APIRouter
from pydantic import BaseModel
from services.ai_service import chat_copilot
from services.simulation_engine import store, SCENARIOS, get_current_metrics

router = APIRouter(prefix="/api/copilot", tags=["copilot"])


class ChatRequest(BaseModel):
    message: str


@router.post("/chat")
async def copilot_chat(req: ChatRequest):
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    metrics = get_current_metrics()

    context = {
        "incident_active": store.incident_active,
        "active_scenario": scenario,
        "incident": {
            "title": sc.get("title", "No active incident"),
            "description": sc.get("description", ""),
            "severity": sc.get("severity", ""),
            "affected_services": sc.get("affected_services", []),
            "root_cause": sc.get("root_cause", ""),
            "trigger": sc.get("trigger", ""),
            "confidence": sc.get("confidence", 0),
        } if sc else {},
        "metrics": metrics,
    }

    response = await chat_copilot(req.message, context)
    return {"response": response, "scenario": scenario}
