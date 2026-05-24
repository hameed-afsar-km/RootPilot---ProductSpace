'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Zap, Database, Cpu, Shield, Server, Network, Box, Wifi, Loader2, AlertTriangle } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useScenarios, useSimulationStatus, useTriggerSimulation, useResetSimulation } from '@/lib/hooks';
import clsx from 'clsx';

const SCENARIO_ICONS: Record<string, React.ElementType> = {
  db_overload:          Database,
  api_latency_spike:    Zap,
  memory_leak:          Cpu,
  deployment_bug:       Box,
  cache_failure:        Server,
  auth_outage:          Shield,
  pod_crash:            Box,
  network_instability:  Wifi,
};

const SEV_CONFIG: Record<string, { cls: string; glow: string; accent: string }> = {
  critical: { cls: 'badge-critical', glow: '0 0 20px rgba(239,68,68,0.15)', accent: 'rgba(239,68,68,0.35)' },
  high:     { cls: 'badge-high',     glow: '0 0 16px rgba(249,115,22,0.1)', accent: 'rgba(249,115,22,0.3)' },
  medium:   { cls: 'badge-medium',   glow: '', accent: 'rgba(234,179,8,0.25)' },
};

export default function SimulationPage() {
  const [triggering, setTriggering] = useState<string | null>(null);
  const [triggered, setTriggered]   = useState<string | null>(null);
  const { data: scenariosData } = useScenarios();
  const { data: simStatus }     = useSimulationStatus();
  const triggerSim  = useTriggerSimulation();
  const resetSim    = useResetSimulation();

  const scenarios: any[] = scenariosData?.scenarios ?? [];
  const active = simStatus?.active;
  const activeScenario = simStatus?.scenario;

  const handleTrigger = async (key: string) => {
    setTriggering(key);
    try {
      await triggerSim.mutateAsync(key);
      setTriggered(key);
    } finally {
      setTriggering(null);
    }
  };

  const handleReset = async () => {
    await resetSim.mutateAsync();
    setTriggered(null);
  };

  return (
    <AppShell title="Incident Simulation Engine" subtitle="Trigger realistic infrastructure incidents for AI analysis and demos">
      {/* Status banner */}
      <AnimatePresence>
        {active && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }}
            className="mb-6 px-5 py-4 flex items-center gap-4 rounded-xl"
            style={{ background:'rgba(239,68,68,0.06)', border:'1px solid rgba(239,68,68,0.25)', backdropFilter:'blur(8px)' }}>
            <AlertTriangle size={18} className="text-red-400 animate-pulse shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-300">Simulation Active: {scenarios.find(s=>s.key===activeScenario)?.title}</p>
              <p className="text-xs text-red-300/50 mt-1">Metrics are degraded. AI agents are analyzing the incident.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <a href="/analyze" className="text-xs px-4 py-2 rounded-lg text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 transition-all font-medium">
                Analyze
              </a>
              <button onClick={handleReset}
                className="text-xs px-4 py-2 rounded-lg text-zinc-300 bg-white/5 border border-white/[0.06] hover:bg-white/10 transition-all flex items-center gap-1.5 font-medium">
                <RotateCcw size={11} /> Reset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scenario grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
        {scenarios.map((sc: any, i: number) => {
          const Icon = SCENARIO_ICONS[sc.key] ?? Zap;
          const cfg  = SEV_CONFIG[sc.severity] ?? SEV_CONFIG.medium;
          const isActive  = activeScenario === sc.key && active;
          const isLoading = triggering === sc.key;

          return (
            <motion.div key={sc.key}
              initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.06 }}
              className={clsx(
                'transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 cursor-pointer flex flex-col'
              )}
              style={{
                background: 'rgba(255,255,255,0.02)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '14px',
                border: isActive ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(255,255,255,0.06)',
                boxShadow: isActive ? cfg.glow : ''
              }}
              onClick={() => !isLoading && !isActive && handleTrigger(sc.key)}>

              {/* Card header */}
              <div className="flex items-start justify-between p-5 pb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: isActive ? 'rgba(239,68,68,0.15)' : 'rgba(99,102,241,0.1)',
                    border: isActive ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(99,102,241,0.2)'
                  }}>
                  <Icon size={18} className={isActive ? 'text-red-400' : 'text-indigo-400'} />
                </div>
                <span className={cfg.cls}>{sc.severity}</span>
              </div>

              {/* Card body */}
              <div className="px-5 pb-4 flex-1 flex flex-col gap-3">
                <div>
                  <p className="text-sm font-semibold text-white mb-1.5 leading-snug">{sc.title}</p>
                  <p className="text-xs text-zinc-400 leading-relaxed">{sc.description?.slice(0, 90)}…</p>
                </div>

                {/* Service tags */}
                <div className="flex flex-wrap gap-1.5">
                  {sc.affected_services?.slice(0, 3).map((s: string) => (
                    <span key={s} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 text-zinc-400 border border-white/[0.06] leading-5">
                      {s}
                    </span>
                  ))}
                </div>

                {/* Trigger button */}
                <button
                  disabled={isLoading || (active && !isActive)}
                  className={clsx(
                    'mt-auto w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all',
                    isActive   ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    isLoading  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                    active     ? 'bg-white/5 text-zinc-600 border border-white/[0.06] cursor-not-allowed' :
                    'bg-indigo-500/15 hover:bg-indigo-500/25 text-white border border-indigo-500/30'
                  )}>
                  {isLoading ? <><Loader2 size={12} className="animate-spin" /> Triggering…</> :
                   isActive  ? <><AlertTriangle size={12} className="animate-pulse" /> Active</> :
                   <><Play size={12} /> Trigger</>}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Reset all */}
      {active && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="flex justify-center">
          <button onClick={handleReset}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-zinc-300 bg-white/5 border border-white/[0.06] hover:bg-white/10 transition-all">
            <RotateCcw size={14} /> Reset to Healthy State
          </button>
        </motion.div>
      )}
    </AppShell>
  );
}
