from fastapi import APIRouter
from pydantic import BaseModel
from services.simulation_engine import store, SCENARIOS
from services.ai_service import analyze_root_cause

router = APIRouter(prefix="/api/analyze", tags=["analyze"])


@router.post("/root-cause")
async def run_rca():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    if not sc:
        return {"error": "No active incident to analyze"}

    incident_data = {
        "scenario": scenario,
        "title": sc["title"],
        "description": sc["description"],
        "severity": sc["severity"],
        "affected_services": sc["affected_services"],
        "trigger": sc["trigger"],
        "confidence": sc["confidence"],
        "reasoning": sc["reasoning"],
        "metrics": sc["metrics"],
        "root_cause": sc["root_cause"],
    }

    result = await analyze_root_cause(incident_data)
    return {"analysis": result, "incident_title": sc["title"]}


@router.get("/summary")
def get_summary():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    if not sc:
        return {"summary": None}
    return {
        "summary": {
            "title": sc["title"],
            "root_cause": sc["root_cause"],
            "trigger": sc["trigger"],
            "confidence": sc["confidence"],
            "affected_services": sc["affected_services"],
            "severity": sc["severity"],
            "reasoning_chain": sc["reasoning"],
            "recommendations": [
                {"action": "Rollback to previous stable version immediately", "priority": "critical", "impact": "high", "complexity": "low"},
                {"action": "Scale up healthy replicas to handle traffic", "priority": "high", "impact": "high", "complexity": "low"},
                {"action": "Add circuit breaker on failing dependency", "priority": "high", "impact": "medium", "complexity": "medium"},
                {"action": "Implement automated canary deployments", "priority": "medium", "impact": "high", "complexity": "high"},
            ],
        }
    }
