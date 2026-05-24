from fastapi import APIRouter
from services.simulation_engine import store, SCENARIOS

router = APIRouter(prefix="/api/topology", tags=["topology"])

_BASE_NODES = [
    {"id": "api-gateway",       "label": "API Gateway",         "type": "gateway",  "x": 400, "y": 80},
    {"id": "auth-service",      "label": "Auth Service",         "type": "service",  "x": 180, "y": 220},
    {"id": "payment-service",   "label": "Payment Service",      "type": "service",  "x": 400, "y": 220},
    {"id": "order-service",     "label": "Order Service",        "type": "service",  "x": 620, "y": 220},
    {"id": "user-service",      "label": "User Service",         "type": "service",  "x": 80,  "y": 360},
    {"id": "analytics-service", "label": "Analytics Service",    "type": "service",  "x": 700, "y": 360},
    {"id": "product-service",   "label": "Product Service",      "type": "service",  "x": 520, "y": 360},
    {"id": "redis-cache",       "label": "Redis Cache",          "type": "cache",    "x": 200, "y": 480},
    {"id": "postgres-primary",  "label": "PostgreSQL Primary",   "type": "database", "x": 420, "y": 500},
    {"id": "kafka",             "label": "Kafka",                "type": "queue",    "x": 650, "y": 480},
    {"id": "k8s-cluster",       "label": "K8s Cluster",          "type": "infra",    "x": 400, "y": 620},
]

_BASE_EDGES = [
    {"source": "api-gateway",      "target": "auth-service",      "label": "auth"},
    {"source": "api-gateway",      "target": "payment-service",   "label": "payments"},
    {"source": "api-gateway",      "target": "order-service",     "label": "orders"},
    {"source": "auth-service",     "target": "user-service",      "label": "user data"},
    {"source": "auth-service",     "target": "redis-cache",       "label": "sessions"},
    {"source": "payment-service",  "target": "postgres-primary",  "label": "transactions"},
    {"source": "order-service",    "target": "postgres-primary",  "label": "orders"},
    {"source": "order-service",    "target": "product-service",   "label": "inventory"},
    {"source": "order-service",    "target": "kafka",             "label": "events"},
    {"source": "analytics-service","target": "kafka",             "label": "consume"},
    {"source": "user-service",     "target": "redis-cache",       "label": "cache"},
    {"source": "k8s-cluster",      "target": "api-gateway",       "label": "hosts"},
    {"source": "k8s-cluster",      "target": "auth-service",      "label": "hosts"},
    {"source": "k8s-cluster",      "target": "payment-service",   "label": "hosts"},
]


@router.get("")
def get_topology():
    scenario = store.active_scenario
    sc = SCENARIOS.get(scenario, {})
    affected = sc.get("affected_services", []) if store.incident_active else []

    nodes = []
    for n in _BASE_NODES:
        status = "down" if n["id"] in affected[:2] else \
                 "degraded" if n["id"] in affected else "healthy"
        nodes.append({**n, "status": status})

    edges = []
    for e in _BASE_EDGES:
        src_down = any(n["id"] == e["source"] and n["status"] != "healthy" for n in nodes)
        tgt_down = any(n["id"] == e["target"] and n["status"] != "healthy" for n in nodes)
        status = "failing" if (src_down or tgt_down) else "healthy"
        edges.append({**e, "status": status})

    return {"nodes": nodes, "edges": edges, "incident_active": store.incident_active}
