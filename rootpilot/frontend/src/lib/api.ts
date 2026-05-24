const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json() as T;
}

// ── Metrics ────────────────────────────────────────────────
export const fetchMetrics = () => req<any>('/api/metrics');

// ── Incidents ──────────────────────────────────────────────
export const fetchIncidents = () => req<any>('/api/incidents');
export const fetchActiveIncident = () => req<any>('/api/incidents/active');

// ── Alerts ────────────────────────────────────────────────
export const fetchAlerts = () => req<any>('/api/alerts');

// ── Logs ──────────────────────────────────────────────────
export const fetchLogs = (params?: { limit?: number; level?: string; service?: string; search?: string }) => {
  const qs = new URLSearchParams();
  if (params?.limit)   qs.set('limit', String(params.limit));
  if (params?.level)   qs.set('level', params.level);
  if (params?.service) qs.set('service', params.service);
  if (params?.search)  qs.set('search', params.search);
  return req<any>(`/api/logs?${qs}`);
};

// ── Deployments ───────────────────────────────────────────
export const fetchDeployments = () => req<any>('/api/deployments');

// ── Agents ────────────────────────────────────────────────
export const fetchAgentStatus = () => req<any>('/api/agents/status');
export const triggerAgentAnalysis = () => req<any>('/api/agents/analyze', { method: 'POST' });

// ── Simulation ────────────────────────────────────────────
export const fetchScenarios = () => req<any>('/api/simulation/scenarios');
export const triggerSimulation = (scenario: string) =>
  req<any>(`/api/simulation/trigger/${scenario}`, { method: 'POST' });
export const resetSimulation = () => req<any>('/api/simulation/reset', { method: 'POST' });
export const fetchSimulationStatus = () => req<any>('/api/simulation/status');

// ── Root Cause Analysis ───────────────────────────────────
export const runRCA = () => req<any>('/api/analyze/root-cause', { method: 'POST' });
export const fetchSummary = () => req<any>('/api/analyze/summary');

// ── Topology ──────────────────────────────────────────────
export const fetchTopology = () => req<any>('/api/topology');

// ── Copilot ───────────────────────────────────────────────
export const sendCopilotMessage = (message: string) =>
  req<any>('/api/copilot/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });

// ── Postmortem ────────────────────────────────────────────
export const generatePostmortem = () =>
  req<any>('/api/postmortem/generate', { method: 'POST' });

// ── Settings ──────────────────────────────────────────────
export const fetchSettings = () => req<any>('/api/settings');
export const updateSettings = (settings: { model: string; ollama_host?: string }) =>
  req<any>('/api/settings', {
    method: 'POST',
    body: JSON.stringify(settings),
  });

// ── SSE Log Stream ────────────────────────────────────────
export function createLogStream(onMessage: (log: any) => void): () => void {
  const es = new EventSource(`${BASE}/api/logs/stream`);
  es.onmessage = (e) => {
    try { onMessage(JSON.parse(e.data)); } catch {}
  };
  return () => es.close();
}
