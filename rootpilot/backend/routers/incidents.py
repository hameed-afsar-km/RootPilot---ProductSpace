import uuid
import random
from datetime import datetime, timedelta
from fastapi import APIRouter
from services.simulation_engine import store, SCENARIOS

router = APIRouter(prefix="/api/incidents", tags=["incidents"])


def _build_incidents():
    incidents = []
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})

    if store.incident_active and sc:
        incidents.append({
            "id": f"INC-{uuid.uuid4().hex[:6].upper()}",
            "title": sc["title"],
            "description": sc["description"],
            "severity": sc["severity"],
            "status": "active",
            "affected_services": sc["affected_services"],
            "started_at": store.scenario_start.isoformat() if store.scenario_start else datetime.utcnow().isoformat(),
            "resolved_at": None,
            "anomaly_score": round(random.uniform(0.78, 0.99), 3),
            "error_rate": sc["metrics"]["error_rate"],
            "root_cause": sc["root_cause"],
            "confidence": sc["confidence"],
            "trigger": sc["trigger"],
        })

    # Add some historical resolved incidents
    for i, (key, s) in enumerate(list(SCENARIOS.items())[:4]):
        if key == scenario:
            continue
        hours_ago = random.randint(2, 72)
        start = datetime.utcnow() - timedelta(hours=hours_ago, minutes=random.randint(5, 55))
        end = start + timedelta(minutes=random.randint(12, 45))
        incidents.append({
            "id": f"INC-{uuid.uuid4().hex[:6].upper()}",
            "title": s["title"],
            "description": s["description"],
            "severity": s["severity"],
            "status": "resolved",
            "affected_services": s["affected_services"],
            "started_at": start.isoformat(),
            "resolved_at": end.isoformat(),
            "anomaly_score": round(random.uniform(0.71, 0.97), 3),
            "error_rate": s["metrics"]["error_rate"],
            "root_cause": s["root_cause"],
            "confidence": s["confidence"],
            "trigger": s["trigger"],
        })

    return incidents


@router.get("")
def list_incidents():
    return {"incidents": _build_incidents(), "total": len(_build_incidents())}


@router.get("/active")
def get_active_incident():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    if not store.incident_active or not sc:
        return {"incident": None}
    return {
        "incident": {
            "id": f"INC-{hash(scenario) % 900000 + 100000}",
            "title": sc["title"],
            "description": sc["description"],
            "severity": sc["severity"],
            "status": "active",
            "affected_services": sc["affected_services"],
            "started_at": store.scenario_start.isoformat() if store.scenario_start else datetime.utcnow().isoformat(),
            "anomaly_score": round(random.uniform(0.85, 0.99), 3),
            "error_rate": sc["metrics"]["error_rate"],
            "root_cause": sc["root_cause"],
            "confidence": sc["confidence"],
            "trigger": sc["trigger"],
            "metrics": sc["metrics"],
            "reasoning": sc["reasoning"],
        }
    }
