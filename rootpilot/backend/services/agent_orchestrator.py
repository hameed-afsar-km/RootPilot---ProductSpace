import asyncio
import random
from datetime import datetime
from typing import Dict, List
from services.simulation_engine import store, SCENARIOS

AGENTS = [
    {"id": "log-analysis-agent",       "name": "Log Analysis Agent",       "icon": "FileText"},
    {"id": "metrics-agent",             "name": "Metrics Agent",             "icon": "Activity"},
    {"id": "deployment-analysis-agent", "name": "Deployment Analysis Agent", "icon": "GitBranch"},
    {"id": "correlation-agent",         "name": "Correlation Agent",         "icon": "Network"},
    {"id": "root-cause-agent",          "name": "Root Cause Agent",          "icon": "Search"},
    {"id": "recommendation-agent",      "name": "Recommendation Agent",      "icon": "Lightbulb"},
]

_AGENT_TASKS = {
    "log-analysis-agent": [
        "Ingesting log streams from 11 services…",
        "Parsing 847,293 log entries from last 30 minutes…",
        "Applying ML anomaly detection on log patterns…",
        "Clustering error signatures by similarity…",
        "Flagging 34 critical log events for correlation…",
    ],
    "metrics-agent": [
        "Sampling CPU, memory, latency across all services…",
        "Computing statistical baselines for 48 metrics…",
        "Detecting Z-score anomalies in time-series data…",
        "Identifying metric correlation clusters…",
        "Building metric causal graph…",
    ],
    "deployment-analysis-agent": [
        "Fetching deployment history for last 72 hours…",
        "Comparing pre/post deployment metric deltas…",
        "Scanning git diff for high-risk code patterns…",
        "Correlating deployment timestamps with metric spikes…",
        "Assessing deployment blast radius…",
    ],
    "correlation-agent": [
        "Cross-referencing log anomalies with metric spikes…",
        "Building temporal correlation matrix…",
        "Identifying service dependency failure chains…",
        "Mapping alert-to-metric-to-log event clusters…",
        "Computing inter-service correlation coefficients…",
    ],
    "root-cause-agent": [
        "Synthesizing signals from all upstream agents…",
        "Running causal inference algorithm…",
        "Ranking root cause hypotheses by confidence…",
        "Validating primary hypothesis against evidence…",
        "Generating root cause explanation with reasoning chain…",
    ],
    "recommendation-agent": [
        "Loading runbook knowledge base…",
        "Matching incident pattern to historical resolutions…",
        "Generating remediation action plan…",
        "Prioritizing recommendations by impact and complexity…",
        "Preparing postmortem template…",
    ],
}

# ── Global agent state ────────────────────────────────────────────────────────
_agent_state: Dict[str, dict] = {}


def _init_agents(status: str = "idle"):
    return {
        a["id"]: {
            "id": a["id"],
            "name": a["name"],
            "icon": a["icon"],
            "status": status,
            "progress": 0,
            "current_task": None,
            "findings": None,
            "processing_time_ms": None,
        }
        for a in AGENTS
    }


_agent_state = _init_agents("idle")


def get_agent_statuses() -> List[dict]:
    return list(_agent_state.values())


def reset_agents():
    global _agent_state
    _agent_state = _init_agents("idle")


async def run_agent_pipeline(scenario_key: str) -> Dict:
    """Simulate multi-agent analysis pipeline with realistic timing."""
    global _agent_state
    _agent_state = _init_agents("idle")

    scenario = SCENARIOS.get(scenario_key, {})
    pipeline_order = [
        ("log-analysis-agent", 3.5),
        ("metrics-agent", 2.8),
        ("deployment-analysis-agent", 2.2),
        ("correlation-agent", 3.0),
        ("root-cause-agent", 4.0),
        ("recommendation-agent", 2.5),
    ]

    results = {}
    for agent_id, duration in pipeline_order:
        _agent_state[agent_id]["status"] = "processing"
        tasks = _AGENT_TASKS.get(agent_id, ["Analyzing…"])

        # Simulate progress through tasks
        steps = len(tasks)
        step_time = duration / steps
        for i, task in enumerate(tasks):
            _agent_state[agent_id]["current_task"] = task
            _agent_state[agent_id]["progress"] = int(((i + 1) / steps) * 100)
            await asyncio.sleep(step_time * random.uniform(0.8, 1.2))

        _agent_state[agent_id]["status"] = "complete"
        _agent_state[agent_id]["progress"] = 100
        _agent_state[agent_id]["processing_time_ms"] = int(duration * 1000)
        _agent_state[agent_id]["findings"] = _get_agent_findings(agent_id, scenario)
        results[agent_id] = _agent_state[agent_id]["findings"]

    return results


def _get_agent_findings(agent_id: str, scenario: dict) -> str:
    findings_map = {
        "log-analysis-agent": f"Identified {random.randint(28, 89)} anomalous log patterns. Critical error cluster detected in {', '.join(scenario.get('affected_services', ['unknown'])[:2])}. Error signature matches known failure mode.",
        "metrics-agent": f"CPU spike to {scenario.get('metrics', {}).get('cpu', 45)}%, P95 latency at {scenario.get('metrics', {}).get('latency_p95', 500)}ms — {random.randint(800, 4000)}% above baseline. {random.randint(4, 8)} metrics breaching SLO thresholds.",
        "deployment-analysis-agent": f"Deployment {scenario.get('trigger', 'recent deployment')} identified. High-risk changes detected in {random.randint(2, 6)} files. Metric delta analysis shows {random.randint(85, 99)}% correlation with incident start.",
        "correlation-agent": f"Strong temporal correlation (r={round(random.uniform(0.87, 0.99), 2)}) between deployment event and metric degradation. Causal chain: deployment → {' → '.join(scenario.get('affected_services', ['service-a', 'service-b'])[:3])}.",
        "root-cause-agent": f"Root cause identified with {int(scenario.get('confidence', 0.87)*100)}% confidence: {scenario.get('root_cause', 'System failure detected')}",
        "recommendation-agent": f"Generated {random.randint(3, 5)} prioritized remediation actions. Estimated recovery time: {random.randint(5, 25)} minutes with immediate rollback. Long-term prevention: {random.randint(2, 4)} structural improvements identified.",
    }
    return findings_map.get(agent_id, "Analysis complete.")
