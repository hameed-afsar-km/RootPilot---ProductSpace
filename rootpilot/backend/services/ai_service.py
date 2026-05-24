import os
import json
import asyncio
import httpx
from typing import AsyncIterator
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Try to import google-generativeai
try:
    import google.generativeai as genai
    if GEMINI_API_KEY:
        genai.configure(api_key=GEMINI_API_KEY)
    _AI_AVAILABLE = bool(GEMINI_API_KEY)
except ImportError:
    _AI_AVAILABLE = False


# ── Root Cause Analysis ───────────────────────────────────────────────────────
ROOT_CAUSE_PROMPT = """You are RootPilot AI — a senior SRE engineer and expert systems analyst.
Analyze the following infrastructure incident data and provide a detailed root cause analysis.

INCIDENT DATA:
{incident_data}

Respond with a JSON object with this EXACT structure:
{{
  "root_cause": "One sentence precise technical root cause",
  "confidence": 0.XX,
  "reasoning_chain": [
    "Step 1: observation",
    "Step 2: correlation",
    "Step 3: hypothesis",
    "Step 4: confirmation",
    "Step 5: blast radius",
    "Step 6: conclusion"
  ],
  "affected_systems": ["service1", "service2"],
  "trigger_event": "Specific triggering event with timestamp",
  "summary": "2-3 sentence executive summary of what happened, impact, and recommended immediate action",
  "recommendations": [
    {{"action": "Immediate action", "priority": "critical", "impact": "high", "complexity": "low"}},
    {{"action": "Short-term fix", "priority": "high", "impact": "high", "complexity": "medium"}},
    {{"action": "Long-term prevention", "priority": "medium", "impact": "high", "complexity": "high"}}
  ]
}}

Be technically precise. Use real service names, version numbers, and specific metrics from the incident data.
"""

COPILOT_SYSTEM_PROMPT = """You are RootPilot AI Copilot — an expert SRE assistant embedded in an AI observability platform.

You have full context of the current infrastructure incident. Answer questions with:
- Technical precision
- Specific service names and metrics
- Actionable recommendations
- SRE-level expertise

Current Platform Context:
{context}

Be concise, confident, and technically accurate. Format responses with markdown when helpful.
Use bullet points for lists. Include specific numbers and service names where relevant.
"""

POSTMORTEM_PROMPT = """You are RootPilot AI — generate a professional incident postmortem report.

INCIDENT DATA:
{incident_data}

Generate a detailed postmortem in markdown format with these sections:
# Incident Postmortem Report

## Executive Summary
## Incident Timeline
## Root Cause Analysis
## Impact Assessment
## Detection & Response
## Contributing Factors
## Action Items
## Prevention Measures

Be technically detailed, professional, and actionable. Include specific metrics, timestamps, and service names.
"""


async def _call_ollama(prompt: str, system_prompt: str = None) -> str:
    from services.settings_service import settings
    url = f"{settings.ollama_host}/api/generate"
    payload = {
        "model": "gemma2:2b",
        "prompt": prompt,
        "stream": False
    }
    if system_prompt:
        payload["system"] = system_prompt
        
    async with httpx.AsyncClient(timeout=25.0) as client:
        res = await client.post(url, json=payload)
        if res.status_code == 200:
            return res.json().get("response", "").strip()
        else:
            raise RuntimeError(f"Ollama returned {res.status_code}: {res.text}")


def _get_mock_rca(incident_data: dict) -> dict:
    """Fallback mock RCA when no API key is configured."""
    scenario = incident_data.get("scenario", "unknown")
    return {
        "root_cause": f"Cascading failure originating from {incident_data.get('trigger', 'unknown trigger')} causing service degradation across {', '.join(incident_data.get('affected_services', ['multiple services'])[:3])}.",
        "confidence": incident_data.get("confidence", 0.87),
        "reasoning_chain": incident_data.get("reasoning", [
            "Anomaly detection triggered: error rate exceeded 5x baseline",
            "Temporal correlation identified with recent deployment event",
            "Service dependency graph analysis reveals upstream failure point",
            "Log pattern matching confirms cascade propagation path",
            "Metric correlation validates root cause hypothesis with 87% confidence",
            "Blast radius mapped: 4 downstream services affected",
        ]),
        "affected_systems": incident_data.get("affected_services", ["api-gateway", "auth-service"]),
        "trigger_event": incident_data.get("trigger", "Deployment event correlated with incident start"),
        "summary": f"{incident_data.get('description', 'An infrastructure incident was detected.')} The AI analysis identified the probable root cause with high confidence. Immediate rollback or targeted remediation is recommended.",
        "recommendations": [
            {"action": "Execute immediate rollback to last stable version", "priority": "critical", "impact": "high", "complexity": "low"},
            {"action": "Increase connection pool limits and add circuit breakers", "priority": "high", "impact": "high", "complexity": "medium"},
            {"action": "Implement automated canary deployment with progressive rollout", "priority": "medium", "impact": "high", "complexity": "high"},
        ],
    }


async def analyze_root_cause(incident_data: dict) -> dict:
    """Run AI root cause analysis on incident data."""
    from services.settings_service import settings
    if settings.active_model == "gemma2:2b":
        try:
            prompt = ROOT_CAUSE_PROMPT.format(incident_data=json.dumps(incident_data, indent=2))
            res_text = await _call_ollama(prompt)
            # Try to extract JSON from markdown fences
            text = res_text.strip()
            if "```" in text:
                parts = text.split("```")
                for part in parts:
                    part_stripped = part.strip()
                    if part_stripped.startswith("json"):
                        part_stripped = part_stripped[4:].strip()
                    if part_stripped.startswith("{") and part_stripped.endswith("}"):
                        text = part_stripped
                        break
            return json.loads(text)
        except Exception as e:
            print(f"Ollama analyze_root_cause failed: {e}")
            return _get_mock_rca(incident_data)

    if not _AI_AVAILABLE:
        await asyncio.sleep(2.5)  # Simulate AI thinking time
        return _get_mock_rca(incident_data)

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        prompt = ROOT_CAUSE_PROMPT.format(incident_data=json.dumps(incident_data, indent=2))
        response = await asyncio.to_thread(model.generate_content, prompt)
        text = response.text.strip()
        # Strip markdown code fences if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text)
    except Exception as e:
        print(f"AI error: {e}")
        return _get_mock_rca(incident_data)


async def chat_copilot(message: str, context: dict) -> str:
    """AI Copilot chat response."""
    from services.settings_service import settings
    if settings.active_model == "gemma2:2b":
        try:
            system = COPILOT_SYSTEM_PROMPT.format(context=json.dumps(context, indent=2))
            prompt = f"User question: {message}"
            return await _call_ollama(prompt, system_prompt=system)
        except Exception as e:
            print(f"Ollama chat_copilot failed: {e}")
            return _get_mock_chat_response(message, context)

    if not _AI_AVAILABLE:
        await asyncio.sleep(1.2)
        return _get_mock_chat_response(message, context)

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        system = COPILOT_SYSTEM_PROMPT.format(context=json.dumps(context, indent=2))
        full_prompt = f"{system}\n\nUser question: {message}"
        response = await asyncio.to_thread(model.generate_content, full_prompt)
        return response.text.strip()
    except Exception as e:
        print(f"AI chat error: {e}")
        return _get_mock_chat_response(message, context)


def _get_mock_chat_response(message: str, context: dict) -> str:
    msg_lower = message.lower()
    scenario = context.get("active_scenario", "")
    incident = context.get("incident", {})
    services = incident.get("affected_services", ["multiple services"])

    if any(w in msg_lower for w in ["why", "cause", "what happened", "root cause"]):
        return f"""## Root Cause Analysis

**Primary Cause:** {incident.get('root_cause', 'Cascading failure detected across distributed services')}

**Trigger Event:** {incident.get('trigger', 'Deployment event correlated with incident start')}

**Blast Radius:**
- Affected services: {', '.join(services[:4])}
- Error rate spike: {context.get('metrics', {}).get('error_rate', 'N/A')}%
- P95 latency: {context.get('metrics', {}).get('latency_p95', 'N/A')}ms

**AI Confidence:** {int(incident.get('confidence', 0.87) * 100)}%

The incident propagated through the service dependency graph starting at the identified trigger point."""

    if any(w in msg_lower for w in ["fix", "resolve", "remediate", "action"]):
        return f"""## Recommended Remediation Steps

### Immediate (0-5 min)
1. **Rollback** affected service to last known-good version
2. **Scale up** healthy replicas to absorb load
3. **Enable circuit breakers** on failing upstream dependencies

### Short-term (5-30 min)
- Increase connection pool limits on {services[0] if services else 'affected services'}
- Flush and rebuild cache layer
- Rotate credentials if authentication-related

### Long-term Prevention
- Implement canary deployments with automated rollback gates
- Add SLO-based alerting at 50% burn rate
- Conduct chaos engineering exercises monthly"""

    if any(w in msg_lower for w in ["service", "which", "affected"]):
        return f"""## Affected Services

{''.join([f'- **{s}** — degraded{chr(10)}' for s in services])}

**Propagation path:** The failure originated and cascaded through service dependencies in the order listed above.

**Current Status:**
- Error rate: {context.get('metrics', {}).get('error_rate', 'elevated')}%
- P99 latency: {context.get('metrics', {}).get('latency_p99', 'elevated')}ms"""

    return f"""## RootPilot AI Analysis

Based on current telemetry and incident context:

**Active Incident:** {incident.get('title', 'Infrastructure degradation detected')}
**Severity:** {incident.get('severity', 'High').upper()}
**Affected Services:** {', '.join(services[:3])}

I'm continuously analyzing logs, metrics, and deployment events. 

Ask me:
- *"Why did this happen?"* — for root cause analysis
- *"How do I fix it?"* — for remediation steps  
- *"Which services are affected?"* — for blast radius
- *"Generate postmortem"* — for a full incident report"""


async def generate_postmortem(incident_data: dict) -> str:
    """Generate AI postmortem report."""
    from services.settings_service import settings
    if settings.active_model == "gemma2:2b":
        try:
            prompt = POSTMORTEM_PROMPT.format(incident_data=json.dumps(incident_data, indent=2))
            return await _call_ollama(prompt)
        except Exception as e:
            print(f"Ollama generate_postmortem failed: {e}")
            return _get_mock_postmortem(incident_data)

    if not _AI_AVAILABLE:
        await asyncio.sleep(3.0)
        return _get_mock_postmortem(incident_data)

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        prompt = POSTMORTEM_PROMPT.format(incident_data=json.dumps(incident_data, indent=2))
        response = await asyncio.to_thread(model.generate_content, prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Postmortem AI error: {e}")
        return _get_mock_postmortem(incident_data)


def _get_mock_postmortem(incident_data: dict) -> str:
    title = incident_data.get("title", "Infrastructure Incident")
    services = incident_data.get("affected_services", [])
    return f"""# Incident Postmortem Report
**Date:** {incident_data.get('started_at', 'N/A')}  
**Severity:** {incident_data.get('severity', 'High').upper()}  
**Status:** Resolved  

---

## Executive Summary
{incident_data.get('description', 'An infrastructure incident caused service degradation.')} The incident affected {len(services)} services and was resolved following AI-guided remediation steps.

## Incident Timeline
| Time | Event |
|------|-------|
| T+0:00 | Anomaly detection triggered — error rate exceeded threshold |
| T+0:02 | Alert fired: {title} |
| T+0:05 | RootPilot AI began automated analysis |
| T+0:08 | Root cause identified with {int(incident_data.get('confidence', 0.87)*100)}% confidence |
| T+0:12 | Remediation steps executed |
| T+0:25 | Services recovering — error rate declining |
| T+0:40 | Full recovery confirmed |

## Root Cause Analysis
{incident_data.get('root_cause', 'Root cause identified by AI analysis.')}

**Trigger:** {incident_data.get('trigger', 'Deployment event')}

## Impact Assessment
- **Affected Services:** {', '.join(services)}
- **Error Rate Peak:** {incident_data.get('metrics', {}).get('error_rate', 'N/A')}%
- **P99 Latency Peak:** {incident_data.get('metrics', {}).get('latency_p99', 'N/A')}ms
- **Estimated User Impact:** Partial service degradation

## Action Items
| Priority | Action | Owner | Due |
|----------|--------|-------|-----|
| Critical | Implement rollback automation | Platform Eng | 1 week |
| High | Add circuit breakers to all service boundaries | SRE | 2 weeks |
| Medium | Improve alerting thresholds | Observability | 3 weeks |
| Low | Conduct postmortem review meeting | Engineering Leads | This week |

## Prevention Measures
1. Automated canary deployments with progressive rollout gates
2. SLO-based alerting at 50% error budget burn rate
3. Monthly chaos engineering exercises
4. Mandatory load testing for all deployments touching database layers
"""
