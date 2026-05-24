'use client';
import { motion } from 'framer-motion';
import { AlertTriangle, Clock, CheckCircle, XCircle, Zap, ChevronRight } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useIncidents } from '@/lib/hooks';
import clsx from 'clsx';

const SEVERITY_CONFIG: Record<string, { cls: string; dot: string }> = {
  critical: { cls: 'badge-critical', dot: 'down' },
  high:     { cls: 'badge-high',     dot: 'degraded' },
  medium:   { cls: 'badge-medium',   dot: 'degraded' },
  low:      { cls: 'badge-low',      dot: 'healthy' },
};

export default function IncidentsPage() {
  const { data, isLoading } = useIncidents();
  const incidents = data?.incidents ?? [];
  const active = incidents.filter((i: any) => i.status === 'active');
  const resolved = incidents.filter((i: any) => i.status !== 'active');

  return (
    <AppShell title="Incidents" subtitle="AI-powered incident detection and analysis">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Active', value: active.length, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
          { label: 'Total (24h)', value: incidents.length, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { label: 'Resolved', value: resolved.length, color: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
        ].map(({ label, value, color, bg }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl p-5" style={{ borderColor: `${color}30`, background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-xs text-zinc-400 mb-1">{label}</p>
            <p className="text-3xl font-bold" style={{ color }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Active incidents */}
      {active.length > 0 && (
        <div className="mb-6">
          <p className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span className="status-dot down" /> Live Incidents
          </p>
          <div className="space-y-3">
            {active.map((inc: any, i: number) => (
              <motion.div key={inc.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl p-5 transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5"
                style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.2)', boxShadow: '0 0 20px rgba(239,68,68,0.08)' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle size={14} className="text-red-400 animate-pulse" />
                      <span className="text-xs text-zinc-500 font-mono">{inc.id}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${SEVERITY_CONFIG[inc.severity]?.cls}`}>
                        {inc.severity.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white mb-1">{inc.title}</h3>
                    <p className="text-xs text-zinc-400 mb-3">{inc.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {inc.affected_services?.map((svc: string) => (
                        <span key={svc} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 border border-white/[0.06] leading-5">
                          {svc}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-2 mb-2 justify-end">
                      <div className="progress-bar w-24">
                        <div className="progress-fill" style={{ width: `${(inc.confidence ?? 0) * 100}%`, background: '#3b82f6' }} />
                      </div>
                      <span className="text-xs text-blue-400 font-bold">{((inc.confidence ?? 0) * 100).toFixed(0)}%</span>
                    </div>
                    <p className="text-[10px] text-zinc-500">AI Confidence</p>
                    <a href="/analyze" className="mt-3 inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                      Analyze <ChevronRight size={11} />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Resolved */}
      <div>
        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Resolved</p>
        <div className="space-y-2">
          {resolved.map((inc: any, i: number) => (
            <motion.div key={inc.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.05 }}
              className="rounded-xl p-4 transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 flex items-center gap-4"
              style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <CheckCircle size={14} className="text-green-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-300 font-medium truncate">{inc.title}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${SEVERITY_CONFIG[inc.severity]?.cls}`}>
                    {inc.severity}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-[10px] text-zinc-500 font-mono">{inc.id}</span>
                  <span className="text-[10px] text-zinc-600">{inc.affected_services?.slice(0, 2).join(', ')}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] text-green-400">Resolved</p>
                <p className="text-[10px] text-zinc-600">AI: {((inc.confidence ?? 0) * 100).toFixed(0)}%</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
