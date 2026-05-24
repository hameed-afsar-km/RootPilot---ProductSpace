'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Loader2, CheckCircle, Clock, FileText, Activity, GitBranch, Network, Search, Lightbulb } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useAgentStatus, useSimulationStatus } from '@/lib/hooks';
import clsx from 'clsx';

const AGENT_ICONS: Record<string, React.ElementType> = {
  'log-analysis-agent':       FileText,
  'metrics-agent':            Activity,
  'deployment-analysis-agent':GitBranch,
  'correlation-agent':        Network,
  'root-cause-agent':         Search,
  'recommendation-agent':     Lightbulb,
};

const STATUS_CONFIG: Record<string, { color: string; border: string; label: string }> = {
  idle:       { color: '#475569', border: 'rgba(71,85,105,0.3)',  label: 'Idle' },
  processing: { color: '#6366f1', border: 'rgba(99,102,241,0.4)', label: 'Processing' },
  complete:   { color: '#22c55e', border: 'rgba(34,197,94,0.3)',  label: 'Complete' },
  error:      { color: '#ef4444', border: 'rgba(239,68,68,0.3)',  label: 'Error' },
};

export default function AgentsPage() {
  const { data: agentData } = useAgentStatus();
  const { data: simData } = useSimulationStatus();
  const agents: any[] = agentData?.agents ?? [];
  const simActive = simData?.active;

  const processing = agents.filter(a => a.status === 'processing').length;
  const complete = agents.filter(a => a.status === 'complete').length;
  const idle = agents.filter(a => a.status === 'idle').length;

  return (
    <AppShell title="Multi-Agent AI Architecture" subtitle="Autonomous agent pipeline for incident analysis">
      {/* Pipeline status */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Processing', value: processing, color: '#6366f1' },
          { label: 'Complete', value: complete, color: '#22c55e' },
          { label: 'Idle', value: idle, color: '#475569' },
        ].map(({ label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="rounded-xl p-4 text-center" style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-2xl font-bold mb-1" style={{ color }}>{value}</p>
            <p className="text-xs text-zinc-500">{label}</p>
          </motion.div>
        ))}
      </div>

      {!simActive && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="mb-5 rounded-xl px-5 py-4 flex items-center gap-3"
          style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <BrainCircuit size={16} className="text-zinc-500" />
          <p className="text-sm text-zinc-400">Trigger a simulation to activate the agent pipeline</p>
          <a href="/simulation" className="ml-auto text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 rounded-lg transition-all">
            Open Simulator →
          </a>
        </motion.div>
      )}

      {/* Agent grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        {agents.map((agent: any, i: number) => {
          const Icon = AGENT_ICONS[agent.id] ?? BrainCircuit;
          const cfg = STATUS_CONFIG[agent.status] ?? STATUS_CONFIG.idle;
          return (
            <motion.div key={agent.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={clsx('rounded-xl p-5 transition-all', agent.status === 'processing' && 'agent-processing', agent.status === 'complete' && 'agent-complete')}
              style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: `1px solid ${cfg.border}` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.border}` }}>
                    <Icon size={16} style={{ color: cfg.color }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-200">{agent.name}</p>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                      style={{ background: `${cfg.color}20`, color: cfg.color, border: `1px solid ${cfg.color}40` }}>
                      {cfg.label}
                    </span>
                  </div>
                </div>
                {agent.status === 'processing' && <Loader2 size={14} className="text-indigo-400 animate-spin" />}
                {agent.status === 'complete'   && <CheckCircle size={14} className="text-green-400" />}
              </div>

              {/* Progress */}
              {agent.status !== 'idle' && (
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-zinc-500">{agent.current_task ? 'Current task' : 'Progress'}</span>
                    <span style={{ color: cfg.color }}>{agent.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${agent.progress}%`, background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}cc)` }} />
                  </div>
                  {agent.current_task && (
                    <p className="text-[10px] text-zinc-500 mt-1.5 truncate">{agent.current_task}</p>
                  )}
                </div>
              )}

              {/* Findings */}
              {agent.findings && (
                <p className="text-[11px] text-zinc-400 p-3 rounded-lg leading-relaxed"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {agent.findings}
                </p>
              )}

              {agent.processing_time_ms && (
                <p className="text-[10px] text-zinc-600 mt-2 flex items-center gap-1">
                  <Clock size={9} /> {agent.processing_time_ms}ms
                </p>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Flow diagram (visual) */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="rounded-xl p-6" style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-5">Agent Orchestration Flow</p>
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
          {agents.map((agent, i) => {
            const Icon = AGENT_ICONS[agent.id] ?? BrainCircuit;
            const cfg = STATUS_CONFIG[agent.status] ?? STATUS_CONFIG.idle;
            return (
              <div key={agent.id} className="flex items-center gap-2 shrink-0">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
                    style={{ background: `${cfg.color}20`, border: `2px solid ${cfg.border}`, boxShadow: agent.status !== 'idle' ? `0 0 12px ${cfg.color}40` : 'none' }}>
                    {agent.status === 'processing'
                      ? <Loader2 size={16} style={{ color: cfg.color }} className="animate-spin" />
                      : <Icon size={16} style={{ color: cfg.color }} />
                    }
                  </div>
                  <p className="text-[9px] text-center text-zinc-500 w-16 leading-tight">{agent.name.replace(' Agent', '')}</p>
                </div>
                {i < agents.length - 1 && (
                  <div className="w-8 h-px shrink-0" style={{ background: agent.status === 'complete' ? '#22c55e' : 'rgba(255,255,255,0.1)' }} />
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </AppShell>
  );
}
