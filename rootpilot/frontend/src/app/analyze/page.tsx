'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BrainCircuit, ChevronRight, Loader2, CheckCircle, AlertTriangle, Lightbulb, Sparkles } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useActiveIncident, useRCA } from '@/lib/hooks';
import { useRunRCA } from '@/lib/hooks';
import clsx from 'clsx';

const PRIORITY_CONFIG: Record<string, string> = {
  critical: 'badge-critical',
  high: 'badge-high',
  medium: 'badge-medium',
  low: 'badge-low',
};

export default function AnalyzePage() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { data: activeData } = useActiveIncident();
  const { data: summaryData } = useRCA();
  const runRCA = useRunRCA();
  const incident = activeData?.incident;
  const summary = summaryData?.summary;

  const handleAnalyze = async () => {
    if (!incident) return;
    setRunning(true);
    try {
      const res = await runRCA.mutateAsync();
      setResult(res.analysis);
    } finally {
      setRunning(false);
    }
  };

  const displayResult = result ?? (summary ? {
    root_cause: summary.root_cause,
    confidence: summary.confidence,
    reasoning_chain: summary.reasoning_chain,
    affected_systems: summary.affected_services,
    trigger_event: summary.trigger,
    recommendations: summary.recommendations,
    summary: `${incident?.description ?? ''} AI analysis identified the probable root cause with ${((summary.confidence ?? 0) * 100).toFixed(0)}% confidence.`,
  } : null);

  return (
    <AppShell title="AI Root Cause Analyzer" subtitle="Multi-signal correlation and causal inference engine">
      {!incident ? (
        <div
          className="rounded-xl p-16 flex flex-col items-center justify-center text-center"
          style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <BrainCircuit size={48} className="text-zinc-600 mb-4" />
          <p className="text-zinc-400 text-lg font-semibold mb-2">No Active Incident</p>
          <p className="text-zinc-500 text-sm mb-6">Trigger a simulation to analyze an incident</p>
          <a href="/simulation" className="px-4 py-2 rounded-lg text-sm font-medium text-indigo-400 border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 transition-all">
            Open Simulator →
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left: incident info + trigger */}
          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-xl p-5"
              style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={14} className="text-red-400 animate-pulse" />
                <span className="text-xs text-red-400 font-semibold uppercase tracking-wider">Active Incident</span>
              </div>
              <h3 className="text-base font-bold text-white mb-2">{incident.title}</h3>
              <p className="text-xs text-zinc-400 mb-4">{incident.description}</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Severity</span>
                  <span className={`px-2 py-0.5 rounded-full ${PRIORITY_CONFIG[incident.severity]}`}>{incident.severity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Trigger</span>
                  <span className="text-zinc-300 text-right max-w-[60%]">{incident.trigger}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Affected</span>
                  <span className="text-zinc-300">{incident.affected_services?.length} services</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {incident.affected_services?.map((s: string) => (
                  <span key={s} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 text-zinc-400 border border-white/10 leading-5">{s}</span>
                ))}
              </div>
            </motion.div>

            {/* Analyze button */}
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              onClick={handleAnalyze} disabled={running}
              className={clsx('w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all',
                running
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-90 glow-subtle-blue'
              )}>
              {running ? (
                <><Loader2 size={16} className="animate-spin" /> AI Analyzing…</>
              ) : (
                <><Sparkles size={16} /> Run AI Root Cause Analysis</>
              )}
            </motion.button>
            {running && (
              <div className="rounded-xl p-4"
                style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs text-indigo-400 mb-2 flex items-center gap-1.5">
                  <Loader2 size={11} className="animate-spin" /> Processing signals…
                </p>
                <div className="ai-thinking h-1.5 rounded-full" />
              </div>
            )}
          </div>

          {/* Right: Analysis results */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {displayResult && (
                <>
                  {/* Confidence + root cause */}
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl p-5"
                    style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <p className="text-xs text-indigo-400 font-semibold mb-2 flex items-center gap-1.5">
                          <BrainCircuit size={12} /> ROOT CAUSE
                        </p>
                        <p className="text-sm text-zinc-200 leading-relaxed">{displayResult.root_cause}</p>
                      </div>
                      <div className="text-center shrink-0">
                        <div className="relative w-16 h-16">
                          <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                            <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="3" />
                            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#6366f1" strokeWidth="3"
                              strokeDasharray={`${(displayResult.confidence ?? 0.87) * 100} 100`}
                              strokeLinecap="round" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-sm font-bold text-indigo-400">
                              {((displayResult.confidence ?? 0.87) * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-1">Confidence</p>
                      </div>
                    </div>
                    {displayResult.summary && (
                      <p className="text-xs text-zinc-400 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        {displayResult.summary}
                      </p>
                    )}
                  </motion.div>

                  {/* Reasoning chain */}
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="rounded-xl p-5"
                    style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-4">AI Reasoning Chain</p>
                    <div className="space-y-2">
                      {(displayResult.reasoning_chain ?? []).map((step: string, i: number) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + i * 0.07 }}
                          className="flex items-start gap-3 p-3 rounded-lg"
                          style={{ background: 'rgba(99,102,241,0.04)', border: '1px solid rgba(99,102,241,0.08)' }}>
                          <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold"
                            style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }}>
                            {i + 1}
                          </div>
                          <p className="text-xs text-zinc-300">{step}</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Recommendations */}
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="rounded-xl p-5"
                    style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Lightbulb size={12} className="text-yellow-400" /> Remediation Recommendations
                    </p>
                    <div className="space-y-3">
                      {(displayResult.recommendations ?? []).map((rec: any, i: number) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.25 + i * 0.06 }}
                          className="flex items-start gap-3 p-3 rounded-lg transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5"
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <CheckCircle size={13} className="text-green-400 mt-0.5 shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm text-zinc-200">{rec.action}</p>
                          </div>
                          <div className="flex gap-1.5 shrink-0">
                            {rec.priority && <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${PRIORITY_CONFIG[rec.priority] ?? 'badge-low'}`}>{rec.priority}</span>}
                            {rec.complexity && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 text-zinc-500 border border-white/08">{rec.complexity}</span>}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {!displayResult && !running && (
              <div className="rounded-xl p-12 flex flex-col items-center justify-center text-center"
                style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Search size={36} className="text-zinc-700 mb-3" />
                <p className="text-zinc-500 text-sm">Click "Run AI Root Cause Analysis" to begin</p>
                <p className="text-zinc-600 text-xs mt-1">AI will analyze logs, metrics, and deployment events</p>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
