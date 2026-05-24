'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from './api';

// ── Metrics (live, refetch every 3s) ─────────────────────
export const useMetrics = () =>
  useQuery({ queryKey: ['metrics'], queryFn: api.fetchMetrics, refetchInterval: 3000 });

// ── Incidents ─────────────────────────────────────────────
export const useIncidents = () =>
  useQuery({ queryKey: ['incidents'], queryFn: api.fetchIncidents, refetchInterval: 5000 });

export const useActiveIncident = () =>
  useQuery({ queryKey: ['active-incident'], queryFn: api.fetchActiveIncident, refetchInterval: 3000 });

// ── Alerts ────────────────────────────────────────────────
export const useAlerts = () =>
  useQuery({ queryKey: ['alerts'], queryFn: api.fetchAlerts, refetchInterval: 4000 });

// ── Logs ──────────────────────────────────────────────────
export const useLogs = (params?: Parameters<typeof api.fetchLogs>[0]) =>
  useQuery({ queryKey: ['logs', params], queryFn: () => api.fetchLogs(params), refetchInterval: 5000 });

// ── Deployments ───────────────────────────────────────────
export const useDeployments = () =>
  useQuery({ queryKey: ['deployments'], queryFn: api.fetchDeployments, refetchInterval: 10000 });

// ── Agents ────────────────────────────────────────────────
export const useAgentStatus = () =>
  useQuery({ queryKey: ['agent-status'], queryFn: api.fetchAgentStatus, refetchInterval: 1000 });

// ── Simulation ────────────────────────────────────────────
export const useScenarios = () =>
  useQuery({ queryKey: ['scenarios'], queryFn: api.fetchScenarios });

export const useSimulationStatus = () =>
  useQuery({ queryKey: ['sim-status'], queryFn: api.fetchSimulationStatus, refetchInterval: 2000 });

// ── RCA ───────────────────────────────────────────────────
export const useRCA = () =>
  useQuery({ queryKey: ['rca-summary'], queryFn: api.fetchSummary, refetchInterval: 5000 });

// ── Topology ──────────────────────────────────────────────
export const useTopology = () =>
  useQuery({ queryKey: ['topology'], queryFn: api.fetchTopology, refetchInterval: 4000 });

// ── Mutations ─────────────────────────────────────────────
export const useTriggerSimulation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.triggerSimulation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['metrics'] });
      qc.invalidateQueries({ queryKey: ['active-incident'] });
      qc.invalidateQueries({ queryKey: ['alerts'] });
      qc.invalidateQueries({ queryKey: ['sim-status'] });
    },
  });
};

export const useResetSimulation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.resetSimulation,
    onSuccess: () => {
      qc.invalidateQueries();
    },
  });
};

export const useRunRCA = () =>
  useMutation({ mutationFn: api.runRCA });

export const useSendCopilot = () =>
  useMutation({ mutationFn: api.sendCopilotMessage });

export const useGeneratePostmortem = () =>
  useMutation({ mutationFn: api.generatePostmortem });

export const useSettings = () =>
  useQuery({ queryKey: ['settings'], queryFn: api.fetchSettings, refetchInterval: 10000 });

export const useUpdateSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
    },
  });
};
