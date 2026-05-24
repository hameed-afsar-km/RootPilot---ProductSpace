import uuid
import random
from datetime import datetime, timedelta
from fastapi import APIRouter
from services.simulation_engine import store, SCENARIOS

router = APIRouter(prefix="/api/alerts", tags=["alerts"])

_ALERT_TEMPLATES = {
    "critical": [
        ("Error Rate Critical", "Error rate exceeded {val}% — immediate action required"),
        ("P99 Latency Critical", "P99 latency at {val}ms — SLO breach imminent"),
        ("Service Down", "{svc} is returning 100% errors — possible outage"),
        ("Database Connection Pool Exhausted", "0/{total} DB connections available"),
    ],
    "high": [
        ("High Memory Usage", "Memory at {val}% on {svc} — approaching OOM threshold"),
        ("CPU Spike", "CPU at {val}% on {svc} — throttling likely"),
        ("Elevated Error Rate", "Error rate at {val}% — above 5% SLO threshold"),
        ("Pod Restart Loop", "{svc} restarted {n} times in the last 10 minutes"),
    ],
    "medium": [
        ("Latency Degradation", "P95 latency at {val}ms — 2x above baseline"),
        ("Cache Miss Rate High", "Cache hit ratio dropped to {val}% on {svc}"),
        ("Retry Budget Burning", "Retry budget 60% consumed on {svc}"),
        ("Deployment in Progress", "Deployment to {svc} in progress — monitoring"),
    ],
    "low": [
        ("Scheduled Maintenance", "Planned maintenance window starting in 30 minutes"),
        ("Certificate Expiry Warning", "TLS certificate for {svc} expires in 14 days"),
        ("Disk Usage Warning", "Disk usage at {val}% on {svc}"),
    ],
}


def _make_alert(severity: str, service: str, metrics: dict) -> dict:
    templates = _ALERT_TEMPLATES[severity]
    title_tpl, msg_tpl = random.choice(templates)
    msg = msg_tpl.format(
        val=round(random.uniform(60, 99), 1),
        svc=service,
        total=100,
        n=random.randint(3, 12),
    )
    return {
        "id": f"ALT-{uuid.uuid4().hex[:6].upper()}",
        "title": title_tpl,
        "message": msg,
        "severity": severity,
        "service": service,
        "triggered_at": (datetime.utcnow() - timedelta(minutes=random.randint(0, 30))).isoformat(),
        "acknowledged": random.random() < 0.3,
        "incident_id": None,
    }


@router.get("")
def get_alerts():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    alerts = []

    if store.incident_active and sc:
        affected = sc["affected_services"]
        metrics = sc["metrics"]
        # Critical alerts for affected services
        for svc in affected[:2]:
            alerts.append(_make_alert("critical", svc, metrics))
        for svc in affected[2:4]:
            alerts.append(_make_alert("high", svc, metrics))
        # Medium/low for others
        for _ in range(3):
            alerts.append(_make_alert("medium", random.choice(affected), metrics))
        alerts.append(_make_alert("low", random.choice(affected), metrics))
    else:
        # Baseline quiet alerts
        services = ["api-gateway", "auth-service", "payment-service", "redis-cache"]
        alerts.append(_make_alert("medium", "api-gateway", {}))
        alerts.append(_make_alert("low", "postgres-primary", {}))
        alerts.append(_make_alert("low", "auth-service", {}))

    # Sort: critical first
    order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    alerts.sort(key=lambda a: order[a["severity"]])
    return {"alerts": alerts, "total": len(alerts),
            "summary": {s: sum(1 for a in alerts if a["severity"] == s) for s in order}}
