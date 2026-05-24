'use client';
import { motion } from 'framer-motion';
import { Zap, Bell, BellOff, Clock, ChevronRight } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useAlerts } from '@/lib/hooks';
import clsx from 'clsx';

const SEV_CONFIG: Record<string, { cls: string; glow: string; bar: string }> = {
  critical: { cls: 'badge-critical', glow: '0 0 12px rgba(239,68,68,0.1)', bar: '#ef4444' },
  high:     { cls: 'badge-high',     glow: '0 0 8px rgba(249,115,22,0.08)', bar: '#f97316' },
  medium:   { cls: 'badge-medium',   glow: '', bar: '#eab308' },
  low:      { cls: 'badge-low',      glow: '', bar: '#22c55e' },
};

const glassStyle = {
  background: 'rgba(255,255,255,0.02)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderRadius: '14px',
  border: '1px solid rgba(255,255,255,0.06)',
} as const;

export default function AlertsPage() {
  const { data } = useAlerts();
  const alerts: any[] = data?.alerts ?? [];
  const summary = data?.summary ?? {};

  return (
    <AppShell title="Alert Management" subtitle="AI-prioritized alerts with noise reduction">
      {/* Summary bar */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {(['critical', 'high', 'medium', 'low'] as const).map((sev, i) => (
          <motion.div key={sev} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-xl p-4 text-center"
            style={{ ...glassStyle, boxShadow: SEV_CONFIG[sev].glow }}>
            <p className={`text-2xl font-bold mb-1`}
              style={{ color: SEV_CONFIG[sev].bar }}>{summary[sev] ?? 0}</p>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${SEV_CONFIG[sev].cls}`}>
              {sev.toUpperCase()}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Alerts list */}
      <div className="space-y-2">
        {alerts.map((alert: any, i: number) => {
          const cfg = SEV_CONFIG[alert.severity] ?? SEV_CONFIG.low;
          return (
            <motion.div key={alert.id}
              initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.04 }}
              className="rounded-xl p-4 transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 flex items-start gap-4"
              style={{ ...glassStyle, boxShadow: cfg.glow }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ ...glassStyle, borderRadius: '10px' }}>
                <Zap size={14} style={{ color: cfg.bar }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-zinc-200">{alert.title}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${cfg.cls}`}>
                    {alert.severity}
                  </span>
                  {alert.acknowledged && (
                    <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <BellOff size={10} /> ack'd
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mb-1">{alert.message}</p>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-zinc-500 bg-white/[0.04] rounded px-1.5 py-0.5">{alert.service}</span>
                  <span className="text-[10px] text-zinc-600 flex items-center gap-1">
                    <Clock size={9} /> {new Date(alert.triggered_at).toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-zinc-600 shrink-0">{alert.id}</span>
            </motion.div>
          );
        })}
      </div>
    </AppShell>
  );
}
