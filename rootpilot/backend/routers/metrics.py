import random
import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter
from services.simulation_engine import store, get_current_metrics, SCENARIOS

router = APIRouter(prefix="/api/metrics", tags=["metrics"])


@router.get("")
def get_metrics():
    current = get_current_metrics()
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    services_health = _build_service_health(current, sc)
    return {
        "timestamp": datetime.utcnow().isoformat(),
        "system_health_score": _calc_health_score(current),
        "incident_active": store.incident_active,
        "active_scenario": scenario,
        "global": {
            "cpu_usage": current["cpu"],
            "memory_usage": current["memory"],
            "latency_p50": current["latency_p50"],
            "latency_p95": current["latency_p95"],
            "latency_p99": current["latency_p99"],
            "error_rate": current["error_rate"],
            "request_rate": current["request_rate"],
        },
        "services": services_health,
        "history": {
            "cpu": store.get_history("cpu", 60),
            "memory": store.get_history("memory", 60),
            "latency_p95": store.get_history("latency_p95", 60),
            "error_rate": store.get_history("error_rate", 60),
            "request_rate": store.get_history("request_rate", 60),
        }
    }


def _calc_health_score(m: dict) -> float:
    score = 100.0
    score -= min(m["error_rate"] * 2, 40)
    score -= min((m["latency_p95"] - 120) / 100, 30) if m["latency_p95"] > 120 else 0
    score -= min((m["cpu"] - 70) / 2, 20) if m["cpu"] > 70 else 0
    score -= min((m["memory"] - 80) / 2, 10) if m["memory"] > 80 else 0
    return round(max(score, 0), 1)


def _build_service_health(current: dict, sc: dict):
    base_services = [
        "api-gateway", "auth-service", "payment-service", "order-service",
        "user-service", "analytics-service", "product-service", "redis-cache", "postgres-primary",
    ]
    affected = sc.get("affected_services", [])
    result = []
    for svc in base_services:
        degraded = svc in affected and store.incident_active
        result.append({
            "service": svc,
            "status": "degraded" if degraded else "healthy",
            "cpu": round(current["cpu"] * random.uniform(0.7, 1.3), 1) if degraded else round(random.uniform(10, 45), 1),
            "memory": round(current["memory"] * random.uniform(0.8, 1.1), 1) if degraded else round(random.uniform(25, 55), 1),
            "latency_p95": round(current["latency_p95"] * random.uniform(0.9, 1.1), 0) if degraded else round(random.uniform(80, 200), 0),
            "error_rate": round(current["error_rate"] * random.uniform(0.8, 1.2), 2) if degraded else round(random.uniform(0.1, 0.8), 2),
            "uptime_pct": round(random.uniform(85, 97), 2) if degraded else round(random.uniform(99.5, 99.99), 2),
        })
    return result
