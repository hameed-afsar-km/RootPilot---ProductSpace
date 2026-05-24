from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from services.simulation_engine import apply_simulation, reset_simulation, store, SCENARIOS
from services.agent_orchestrator import run_agent_pipeline, reset_agents, get_agent_statuses
import asyncio

router = APIRouter(prefix="/api/simulation", tags=["simulation"])


class SimulateRequest(BaseModel):
    scenario: str


@router.get("/scenarios")
def list_scenarios():
    return {
        "scenarios": [
            {
                "key": key,
                "title": sc["title"],
                "description": sc["description"],
                "severity": sc["severity"],
                "affected_services": sc["affected_services"],
            }
            for key, sc in SCENARIOS.items()
        ]
    }


@router.post("/trigger/{scenario}")
async def trigger_simulation(scenario: str, background_tasks: BackgroundTasks):
    if scenario not in SCENARIOS:
        return {"error": f"Unknown scenario: {scenario}"}
    apply_simulation(scenario)
    reset_agents()
    # Run agent pipeline in background
    background_tasks.add_task(run_agent_pipeline, scenario)
    sc = SCENARIOS[scenario]
    return {
        "success": True,
        "scenario": scenario,
        "message": f"Incident simulation started: {sc['title']}",
        "severity": sc["severity"],
        "affected_services": sc["affected_services"],
    }


@router.post("/reset")
def reset_simulation_endpoint():
    reset_simulation()
    reset_agents()
    return {"success": True, "message": "Simulation reset — system returning to healthy state"}


@router.get("/status")
def get_simulation_status():
    return {
        "active": store.incident_active,
        "scenario": store.active_scenario,
        "started_at": store.scenario_start.isoformat() if store.scenario_start else None,
        "agents": get_agent_statuses(),
    }
