'use client';
import { motion } from 'framer-motion';
import { GitBranch, CheckCircle, XCircle, RotateCcw, Clock, AlertTriangle, User } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useDeployments } from '@/lib/hooks';

const STATUS_CONFIG: Record<string, { color: string; cls: string; icon: React.ElementType }> = {
  success:     { color: '#22c55e', cls: 'badge-low',      icon: CheckCircle },
  failed:      { color: '#ef4444', cls: 'badge-critical',  icon: XCircle },
  rolled_back: { color: '#f97316', cls: 'badge-high',      icon: RotateCcw },
};

export default function DeploymentsPage() {
  const { data } = useDeployments();
  const deps: any[] = data?.deployments ?? [];
  const correlated = deps.filter(d => d.incident_correlated);

  return (
    <AppShell title="Deployment Tracking" subtitle="Version history with incident correlation analysis">
      {correlated.length > 0 && (
        <div className="mb-5 rounded-xl px-5 py-3 flex items-center gap-3"
          style={{
            background: 'rgba(239,68,68,0.06)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '14px',
            border: '1px solid rgba(239,68,68,0.3)'
          }}>
          <AlertTriangle size={14} className="text-red-400 shrink-0" />
          <p className="text-sm text-red-300">
            {correlated.length} deployment{correlated.length > 1 ? 's' : ''} correlated with active incident
          </p>
        </div>
      )}

      <div className="space-y-3">
        {deps.map((dep: any, i: number) => {
          const cfg = STATUS_CONFIG[dep.status] ?? STATUS_CONFIG.success;
          const Icon = cfg.icon;
          return (
            <motion.div key={dep.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl p-5 transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5"
              style={{
                background: dep.incident_correlated ? 'rgba(239,68,68,0.06)' : 'rgba(255,255,255,0.02)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '14px',
                border: dep.incident_correlated ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(255,255,255,0.06)',
                ...(dep.incident_correlated ? { boxShadow: '0 0 20px rgba(239,68,68,0.08)' } : {})
              }}>
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}30` }}>
                  <Icon size={16} style={{ color: cfg.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-bold text-white font-mono">{dep.version}</span>
                    <span className="text-xs text-zinc-400">→</span>
                    <span className="text-sm font-medium text-zinc-300">{dep.service}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${cfg.cls}`}>{dep.status}</span>
                    {dep.incident_correlated && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 font-semibold flex items-center gap-1">
                        <AlertTriangle size={9} /> Incident Correlated
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-zinc-500 mb-3">
                    <span className="flex items-center gap-1"><Clock size={9} /> {new Date(dep.deployed_at).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><User size={9} /> {dep.deployed_by}</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06]">{dep.environment}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dep.changes?.map((change: string, ci: number) => (
                      <span key={ci} className="text-[10px] px-2 py-1 rounded bg-white/[0.03] text-zinc-400 border border-white/[0.05]">
                        {change}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-zinc-600 shrink-0">{dep.id}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </AppShell>
  );
}
