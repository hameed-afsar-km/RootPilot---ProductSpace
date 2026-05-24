from fastapi import APIRouter
from services.ai_service import generate_postmortem
from services.simulation_engine import store, SCENARIOS, get_current_metrics

router = APIRouter(prefix="/api/postmortem", tags=["postmortem"])


@router.post("/generate")
async def create_postmortem():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    if not sc:
        return {"error": "No active incident to generate postmortem for"}

    metrics = get_current_metrics()
    incident_data = {
        "title": sc["title"],
        "description": sc["description"],
        "severity": sc["severity"],
        "affected_services": sc["affected_services"],
        "trigger": sc["trigger"],
        "root_cause": sc["root_cause"],
        "confidence": sc["confidence"],
        "reasoning": sc["reasoning"],
        "metrics": sc["metrics"],
        "started_at": store.scenario_start.isoformat() if store.scenario_start else "N/A",
    }

    report = await generate_postmortem(incident_data)
    return {"report": report, "incident_title": sc["title"]}
