from enum import Enum
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime


class SeverityLevel(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, Enum):
    ACTIVE = "active"
    INVESTIGATING = "investigating"
    RESOLVED = "resolved"
    MITIGATED = "mitigated"


class Incident(BaseModel):
    id: str
    title: str
    description: str
    severity: SeverityLevel
    status: IncidentStatus
    affected_services: List[str]
    started_at: datetime
    resolved_at: Optional[datetime] = None
    anomaly_score: float
    error_rate: float
    root_cause: Optional[str] = None
    confidence: Optional[float] = None


class Alert(BaseModel):
    id: str
    title: str
    message: str
    severity: SeverityLevel
    service: str
    triggered_at: datetime
    acknowledged: bool = False
    incident_id: Optional[str] = None


class MetricPoint(BaseModel):
    timestamp: datetime
    value: float


class ServiceMetrics(BaseModel):
    service: str
    cpu_usage: float
    memory_usage: float
    latency_p50: float
    latency_p95: float
    latency_p99: float
    error_rate: float
    request_rate: float
    uptime_pct: float
    history: List[MetricPoint] = []


class LogEntry(BaseModel):
    id: str
    timestamp: datetime
    level: str  # INFO, WARN, ERROR, CRITICAL
    service: str
    message: str
    trace_id: Optional[str] = None
    span_id: Optional[str] = None
    ai_flagged: bool = False
    ai_reason: Optional[str] = None


class Deployment(BaseModel):
    id: str
    version: str
    service: str
    deployed_at: datetime
    deployed_by: str
    status: str
    environment: str
    changes: List[str]
    incident_correlated: bool = False
    incident_id: Optional[str] = None


class AgentStatus(BaseModel):
    id: str
    name: str
    status: str  # idle, processing, complete, error
    progress: int  # 0-100
    current_task: Optional[str] = None
    findings: Optional[str] = None
    processing_time_ms: Optional[int] = None


class TopologyNode(BaseModel):
    id: str
    label: str
    type: str  # service, database, cache, gateway, queue
    status: str  # healthy, degraded, down
    x: float
    y: float
    metrics: dict = {}


class TopologyEdge(BaseModel):
    source: str
    target: str
    label: Optional[str] = None
    status: str = "healthy"
    latency_ms: Optional[float] = None


class SimulationScenario(str, Enum):
    DB_OVERLOAD = "db_overload"
    API_LATENCY_SPIKE = "api_latency_spike"
    MEMORY_LEAK = "memory_leak"
    DEPLOYMENT_BUG = "deployment_bug"
    CACHE_FAILURE = "cache_failure"
    AUTH_OUTAGE = "auth_outage"
    POD_CRASH = "pod_crash"
    NETWORK_INSTABILITY = "network_instability"


class RootCauseAnalysis(BaseModel):
    incident_id: str
    root_cause: str
    confidence: float
    reasoning_chain: List[str]
    affected_systems: List[str]
    trigger_event: str
    recommendations: List[dict]
    summary: str
    generated_at: datetime
