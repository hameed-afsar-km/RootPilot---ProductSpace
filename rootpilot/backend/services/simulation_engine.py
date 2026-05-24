import random
import time
from datetime import datetime, timedelta
from typing import Dict, List, Any
import asyncio

# ── Global state store (in-memory time-series) ──────────────────────────────
class MetricStore:
    def __init__(self):
        self.active_scenario: str | None = None
        self.scenario_start: datetime | None = None
        self.incident_active: bool = False
        self._base = {
            "cpu": 28.0, "memory": 42.0,
            "latency_p50": 45.0, "latency_p95": 120.0, "latency_p99": 210.0,
            "error_rate": 0.4, "request_rate": 340.0,
        }
        self._current = dict(self._base)
        self._history: Dict[str, List[Dict]] = {k: [] for k in self._base}
        self._tick()

    def _tick(self):
        """Seed 60 historical data points."""
        now = datetime.utcnow()
        for i in range(60, 0, -1):
            ts = (now - timedelta(minutes=i)).isoformat()
            for k, base in self._base.items():
                jitter = random.gauss(0, base * 0.05)
                self._history[k].append({"timestamp": ts, "value": round(base + jitter, 2)})

    def update(self, overrides: Dict[str, float]):
        for k, v in overrides.items():
            self._current[k] = round(v, 2)
        ts = datetime.utcnow().isoformat()
        for k, v in self._current.items():
            self._history[k].append({"timestamp": ts, "value": v})
            if len(self._history[k]) > 120:
                self._history[k].pop(0)

    def get_current(self) -> Dict:
        return dict(self._current)

    def get_history(self, metric: str, last_n: int = 60) -> List[Dict]:
        return self._history.get(metric, [])[-last_n:]

    def reset(self):
        self._current = dict(self._base)
        self.active_scenario = None
        self.incident_active = False
        self.scenario_start = None


store = MetricStore()


# ── Simulation Engine ────────────────────────────────────────────────────────
SCENARIOS: Dict[str, Dict[str, Any]] = {
    "db_overload": {
        "title": "Database Overload",
        "description": "Primary PostgreSQL cluster experiencing connection pool exhaustion and query timeouts.",
        "affected_services": ["payment-service", "user-service", "order-service", "postgres-primary"],
        "severity": "critical",
        "metrics": {"cpu": 91.0, "memory": 87.0, "latency_p95": 4800.0, "latency_p99": 9200.0, "error_rate": 34.5, "request_rate": 180.0},
        "root_cause": "Deployment v3.1.2 introduced an N+1 query pattern in the order listing endpoint causing connection pool exhaustion on postgres-primary.",
        "trigger": "Deployment v3.1.2 to order-service at 14:02 UTC",
        "confidence": 0.94,
        "reasoning": [
            "Detected 847% increase in DB connection wait time starting at 14:03 UTC",
            "Correlated with deployment v3.1.2 pushed to order-service at 14:02 UTC",
            "order-service /api/orders endpoint latency increased from 45ms → 4800ms",
            "Identified N+1 query pattern: 1 parent query + 847 child queries per request",
            "Connection pool exhaustion triggered cascade to payment-service and user-service",
            "Error rate spiked from 0.4% to 34.5% within 90 seconds of deployment",
        ],
    },
    "api_latency_spike": {
        "title": "API Gateway Latency Spike",
        "description": "API Gateway experiencing severe latency degradation affecting all downstream services.",
        "affected_services": ["api-gateway", "auth-service", "frontend", "cdn"],
        "severity": "high",
        "metrics": {"cpu": 67.0, "memory": 58.0, "latency_p95": 3200.0, "latency_p99": 7800.0, "error_rate": 12.3, "request_rate": 290.0},
        "root_cause": "TLS certificate renewal process on api-gateway consumed excessive CPU causing request queue buildup and timeout cascades.",
        "trigger": "Automated TLS certificate renewal at 03:00 UTC",
        "confidence": 0.88,
        "reasoning": [
            "API Gateway CPU spike to 94% detected at 03:01 UTC",
            "Correlated with scheduled TLS certificate renewal job",
            "Certificate renewal process spawned 48 parallel goroutines consuming all CPU cores",
            "Request queue depth reached 12,400 pending requests within 2 minutes",
            "Downstream auth-service began rejecting requests due to upstream timeout",
            "CDN edge nodes started returning 504 errors to end users",
        ],
    },
    "memory_leak": {
        "title": "Memory Leak — Analytics Service",
        "description": "analytics-service exhibiting progressive memory growth leading to OOM kill and pod restart loop.",
        "affected_services": ["analytics-service", "kafka-consumer", "redis-cache"],
        "severity": "high",
        "metrics": {"cpu": 54.0, "memory": 96.0, "latency_p95": 890.0, "latency_p99": 2100.0, "error_rate": 8.7, "request_rate": 310.0},
        "root_cause": "Memory leak in analytics-service v2.8.0 — event listener not detached after WebSocket disconnect causing 2.4MB heap growth per connection.",
        "trigger": "Deployment v2.8.0 to analytics-service 6 hours prior",
        "confidence": 0.91,
        "reasoning": [
            "analytics-service memory grew from 42% → 96% over 6-hour period",
            "Growth rate: ~9MB/min — consistent with per-connection leak pattern",
            "Heap dump analysis shows 847 orphaned EventEmitter instances",
            "Each WebSocket disconnect leaves event listener attached to closed socket",
            "OOM kill triggered at 03:47 UTC causing Kubernetes pod restart",
            "kafka-consumer group offset reset on restart causing 3-minute message replay lag",
        ],
    },
    "deployment_bug": {
        "title": "Bad Deployment — Auth Service",
        "description": "auth-service v4.0.1 deployment introduced regression causing JWT validation failures.",
        "affected_services": ["auth-service", "api-gateway", "payment-service", "user-service"],
        "severity": "critical",
        "metrics": {"cpu": 43.0, "memory": 51.0, "latency_p95": 280.0, "latency_p99": 890.0, "error_rate": 67.2, "request_rate": 156.0},
        "root_cause": "auth-service v4.0.1 uses RS256 algorithm but was deployed with HS256 signing key, causing all JWT validations to fail with 401 Unauthorized.",
        "trigger": "Deployment v4.0.1 to auth-service",
        "confidence": 0.97,
        "reasoning": [
            "Error rate spiked to 67.2% immediately after auth-service v4.0.1 deployment",
            "All errors are HTTP 401 Unauthorized — authentication layer failure",
            "auth-service logs show: 'JWT algorithm mismatch: expected RS256, got HS256'",
            "Deployment diff shows JWT_ALGORITHM env var changed from RS256 to HS256 in v4.0.1",
            "All services requiring authentication are affected — cascade blast radius",
            "Rollback to v4.0.0 is immediate recommended action",
        ],
    },
    "cache_failure": {
        "title": "Redis Cache Cluster Failure",
        "description": "Redis primary node failure causing cache miss storm and database overload.",
        "affected_services": ["redis-primary", "session-service", "product-service", "postgres-primary"],
        "severity": "critical",
        "metrics": {"cpu": 89.0, "memory": 76.0, "latency_p95": 2800.0, "latency_p99": 5600.0, "error_rate": 22.1, "request_rate": 245.0},
        "root_cause": "Redis primary node ran out of memory (maxmemory policy: noeviction) causing writes to fail, triggering cache miss storm on downstream services.",
        "trigger": "Redis maxmemory threshold breached",
        "confidence": 0.93,
        "reasoning": [
            "Redis primary OOM error detected at 16:34 UTC",
            "Cache hit rate dropped from 94% to 0% within 45 seconds",
            "100% cache miss storm redirected all reads to postgres-primary",
            "Database connection pool exhausted under 40x normal read load",
            "session-service started returning 500 errors due to session lookup failures",
            "product-service latency increased from 32ms → 2800ms under DB load",
        ],
    },
    "auth_outage": {
        "title": "Authentication Service Outage",
        "description": "Complete authentication service unavailability blocking all user logins.",
        "affected_services": ["auth-service", "oauth-provider", "user-service", "api-gateway"],
        "severity": "critical",
        "metrics": {"cpu": 12.0, "memory": 31.0, "latency_p95": 30000.0, "latency_p99": 30000.0, "error_rate": 89.4, "request_rate": 45.0},
        "root_cause": "Third-party OAuth provider (Google) rate limited our client credentials after exceeding 10,000 token refresh requests/hour due to missing token caching.",
        "trigger": "OAuth rate limit hit at 09:15 UTC",
        "confidence": 0.96,
        "reasoning": [
            "auth-service returning HTTP 429 from Google OAuth at 09:15 UTC",
            "Token cache was accidentally disabled in config deployment at 09:00 UTC",
            "Without cache, every API request triggers a token refresh — 15,400 req/hr",
            "Google rate limit is 10,000 token refresh req/hr per client",
            "Rate limit exceeded causing all new authentications to fail with 429",
            "Existing sessions with valid tokens still work — explains 10.6% success rate",
        ],
    },
    "pod_crash": {
        "title": "Kubernetes Pod Crash Loop",
        "description": "payment-service pods entering CrashLoopBackOff due to startup probe failure.",
        "affected_services": ["payment-service", "k8s-cluster", "stripe-integration", "order-service"],
        "severity": "high",
        "metrics": {"cpu": 71.0, "memory": 68.0, "latency_p95": 1900.0, "latency_p99": 4200.0, "error_rate": 41.3, "request_rate": 198.0},
        "root_cause": "payment-service pods failing startup probe because Stripe API credentials in Kubernetes Secret were rotated without updating the deployment environment.",
        "trigger": "Secret rotation at 11:00 UTC",
        "confidence": 0.89,
        "reasoning": [
            "3/3 payment-service pods in CrashLoopBackOff since 11:03 UTC",
            "Pod startup probe hitting /health/stripe endpoint — returns 500",
            "Stripe client initialization fails: 'Invalid API Key provided'",
            "Kubernetes Secret 'stripe-credentials' was rotated at 11:00 UTC",
            "Deployment still references old SECRET_VERSION causing stale credentials",
            "order-service payment initiation failing with 503 Service Unavailable",
        ],
    },
    "network_instability": {
        "title": "Network Instability — Packet Loss",
        "description": "Intermittent packet loss between availability zones causing service mesh timeouts.",
        "affected_services": ["service-mesh", "grpc-services", "data-pipeline", "monitoring"],
        "severity": "medium",
        "metrics": {"cpu": 38.0, "memory": 47.0, "latency_p95": 1200.0, "latency_p99": 3800.0, "error_rate": 6.8, "request_rate": 315.0},
        "root_cause": "BGP route flap between us-east-1a and us-east-1b availability zones causing 12% packet loss on inter-AZ gRPC service communication.",
        "trigger": "BGP route flap detected at 22:47 UTC",
        "confidence": 0.82,
        "reasoning": [
            "Network monitoring detected 12% packet loss between AZ us-east-1a ↔ us-east-1b",
            "BGP session between core routers flapped 7 times in 4-minute window",
            "gRPC services using inter-AZ calls experiencing timeout spikes",
            "service-mesh Envoy retries masking ~68% of errors — actual impact higher",
            "data-pipeline Kafka consumer lag growing: 847,000 messages behind",
            "AWS Support ticket #1234567 opened — underlying infrastructure issue",
        ],
    },
}


def get_scenario_data(scenario_key: str) -> Dict[str, Any]:
    return SCENARIOS.get(scenario_key, {})


def apply_simulation(scenario_key: str):
    scenario = SCENARIOS.get(scenario_key)
    if not scenario:
        return False
    store.active_scenario = scenario_key
    store.incident_active = True
    store.scenario_start = datetime.utcnow()
    store.update(scenario["metrics"])
    return True


def reset_simulation():
    store.reset()
    # Seed fresh healthy data
    store.update({"cpu": 28.0, "memory": 42.0, "latency_p50": 45.0,
                  "latency_p95": 120.0, "latency_p99": 210.0,
                  "error_rate": 0.4, "request_rate": 340.0})


def get_current_metrics() -> Dict:
    base = store.get_current()
    # Add small real-time jitter so charts feel live
    jitter = lambda v, pct=0.02: round(v * (1 + random.uniform(-pct, pct)), 2)
    return {k: jitter(v) for k, v in base.items()}
