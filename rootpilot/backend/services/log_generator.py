import random
import uuid
from datetime import datetime, timedelta
from typing import List
from services.simulation_engine import store, SCENARIOS

# Per-service log templates
_LOG_TEMPLATES = {
    "INFO": [
        "{service} — request processed in {latency}ms [GET /api/v2/{endpoint}] trace={trace}",
        "{service} — cache hit ratio {ratio}% for key prefix '{prefix}'",
        "{service} — health check passed, uptime={uptime}h",
        "{service} — auto-scaling: current replicas=3, desired=3",
        "{service} — deployment heartbeat OK, version={version}",
        "{service} — metrics flushed to prometheus scrape endpoint",
    ],
    "WARN": [
        "{service} — response time elevated: {latency}ms > 500ms threshold [POST /api/{endpoint}]",
        "{service} — memory usage at {pct}% of container limit",
        "{service} — retry attempt {n}/3 for downstream call to {dep}",
        "{service} — rate limit approaching: {count}/10000 req/min",
        "{service} — circuit breaker half-open for {dep} after {n} failures",
        "{service} — DB connection pool at {pct}% capacity ({used}/{total} connections)",
    ],
    "ERROR": [
        "{service} — timeout after {latency}ms calling {dep} [trace={trace}]",
        "{service} — HTTP 503 received from {dep}: Service Unavailable",
        "{service} — database query exceeded {latency}ms timeout, rolling back transaction",
        "{service} — failed to parse response from {dep}: unexpected null field 'user_id'",
        "{service} — connection refused: {dep}:5432 — retrying in 5s",
        "{service} — JWT validation failed: algorithm mismatch expected RS256 got HS256",
    ],
    "CRITICAL": [
        "{service} — CIRCUIT BREAKER OPEN: {dep} — all requests failing for {n}s",
        "{service} — OOM Kill imminent: heap at {pct}% ({used}MB/{total}MB)",
        "{service} — pod evicted by kubelet: memory limit exceeded",
        "{service} — catastrophic: connection pool exhausted — 0/{total} connections available",
        "{service} — data corruption detected in shard {n}, initiating emergency snapshot",
        "{service} — FATAL: cannot connect to primary database — failover initiated",
    ],
}

_SERVICES = [
    "api-gateway", "auth-service", "payment-service", "order-service",
    "user-service", "analytics-service", "product-service", "notification-service",
    "redis-cache", "postgres-primary", "kafka-consumer",
]

_ENDPOINTS = ["users", "orders", "payments", "products", "auth/token", "sessions", "events"]
_VERSIONS = ["v2.9.1", "v3.0.0", "v3.1.2", "v4.0.1", "v2.8.0"]


def _fill(template: str, service: str) -> str:
    return template.format(
        service=service,
        latency=random.randint(80, 9800),
        endpoint=random.choice(_ENDPOINTS),
        trace=uuid.uuid4().hex[:12],
        ratio=round(random.uniform(60, 99), 1),
        prefix=random.choice(["session:", "user:", "product:", "cart:"]),
        uptime=round(random.uniform(12, 720), 1),
        version=random.choice(_VERSIONS),
        pct=random.randint(60, 99),
        count=random.randint(7000, 9900),
        n=random.randint(1, 5),
        dep=random.choice(_SERVICES),
        used=random.randint(80, 99),
        total=random.randint(100, 100),
    )


def generate_log_batch(count: int = 20) -> List[dict]:
    logs = []
    scenario = store.active_scenario
    incident_active = store.incident_active

    for _ in range(count):
        # Weight log levels toward ERROR/CRITICAL during incidents
        if incident_active:
            level = random.choices(
                ["INFO", "WARN", "ERROR", "CRITICAL"],
                weights=[10, 20, 45, 25]
            )[0]
            # Bias toward affected services
            affected = SCENARIOS.get(scenario, {}).get("affected_services", _SERVICES)
            service = random.choice(affected + _SERVICES[:3])
        else:
            level = random.choices(
                ["INFO", "WARN", "ERROR", "CRITICAL"],
                weights=[70, 20, 9, 1]
            )[0]
            service = random.choice(_SERVICES)

        template = random.choice(_LOG_TEMPLATES[level])
        message = _fill(template, service)

        # AI flagging logic
        ai_flagged = incident_active and level in ("ERROR", "CRITICAL") and random.random() < 0.55
        ai_reason = None
        if ai_flagged:
            ai_reason = random.choice([
                "Correlated with active incident — potential root cause signal",
                "Anomalous pattern detected: matches known failure signature",
                "Temporal correlation with deployment event",
                "High error frequency from this service — blast radius indicator",
            ])

        logs.append({
            "id": uuid.uuid4().hex,
            "timestamp": datetime.utcnow().isoformat(),
            "level": level,
            "service": service,
            "message": message,
            "trace_id": uuid.uuid4().hex[:16],
            "span_id": uuid.uuid4().hex[:8],
            "ai_flagged": ai_flagged,
            "ai_reason": ai_reason,
        })

    return logs


def generate_historical_logs(count: int = 100) -> List[dict]:
    logs = []
    now = datetime.utcnow()
    for i in range(count):
        ts = now - timedelta(seconds=random.randint(0, 3600))
        level = random.choices(["INFO", "WARN", "ERROR", "CRITICAL"], weights=[65, 22, 11, 2])[0]
        service = random.choice(_SERVICES)
        template = random.choice(_LOG_TEMPLATES[level])
        message = _fill(template, service)
        logs.append({
            "id": uuid.uuid4().hex,
            "timestamp": ts.isoformat(),
            "level": level,
            "service": service,
            "message": message,
            "trace_id": uuid.uuid4().hex[:16],
            "span_id": uuid.uuid4().hex[:8],
            "ai_flagged": False,
            "ai_reason": None,
        })
    logs.sort(key=lambda x: x["timestamp"], reverse=True)
    return logs
