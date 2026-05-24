import uuid
import random
from datetime import datetime, timedelta
from fastapi import APIRouter
from services.simulation_engine import store, SCENARIOS

router = APIRouter(prefix="/api/deployments", tags=["deployments"])

_SERVICES = ["api-gateway", "auth-service", "payment-service", "order-service",
             "user-service", "analytics-service", "product-service"]
_AUTHORS = ["sarah.chen", "marcus.reyes", "priya.patel", "james.wu", "anna.kowalski", "dev-bot"]
_CHANGES = [
    ["Optimized database query in order listing endpoint", "Added N+1 query guard"],
    ["Updated JWT signing algorithm to RS256", "Rotated API credentials"],
    ["Implemented connection pool backoff strategy", "Added circuit breaker for Redis"],
    ["Fixed memory leak in WebSocket event handler", "Reduced heap allocation in hot path"],
    ["Upgraded dependency: redis-client v4.2 → v5.0", "Bumped node version 18 → 20"],
    ["Added cache warming on startup", "Reduced cold start latency by 340ms"],
    ["Deployed hotfix for authentication bypass vulnerability", "Patched CVE-2024-1337"],
    ["Enabled distributed tracing via OpenTelemetry", "Added structured logging"],
]


def _build_deployments():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    deployments = []
    now = datetime.utcnow()

    # If incident active, first deployment is correlated
    if store.incident_active and sc:
        trigger = sc.get("trigger", "")
        svc = sc["affected_services"][0] if sc.get("affected_services") else "unknown-service"
        version = trigger.split(" ")[1] if " " in trigger else "v3.1.2"
        deployments.append({
            "id": f"DEP-{uuid.uuid4().hex[:6].upper()}",
            "version": version,
            "service": svc,
            "deployed_at": (store.scenario_start - timedelta(minutes=2)).isoformat() if store.scenario_start else now.isoformat(),
            "deployed_by": random.choice(_AUTHORS),
            "status": "failed",
            "environment": "production",
            "changes": random.choice(_CHANGES),
            "incident_correlated": True,
            "incident_id": f"INC-{hash(scenario) % 900000 + 100000}",
        })

    # Historical deployments
    for i in range(9):
        svc = random.choice(_SERVICES)
        major = random.randint(1, 4)
        minor = random.randint(0, 9)
        patch = random.randint(0, 15)
        deployed_at = now - timedelta(hours=random.randint(1, 168), minutes=random.randint(0, 59))
        deployments.append({
            "id": f"DEP-{uuid.uuid4().hex[:6].upper()}",
            "version": f"v{major}.{minor}.{patch}",
            "service": svc,
            "deployed_at": deployed_at.isoformat(),
            "deployed_by": random.choice(_AUTHORS),
            "status": random.choice(["success", "success", "success", "rolled_back"]),
            "environment": random.choice(["production", "staging"]),
            "changes": random.choice(_CHANGES),
            "incident_correlated": False,
            "incident_id": None,
        })

    deployments.sort(key=lambda d: d["deployed_at"], reverse=True)
    return deployments


@router.get("")
def get_deployments():
    deps = _build_deployments()
    return {"deployments": deps, "total": len(deps)}
