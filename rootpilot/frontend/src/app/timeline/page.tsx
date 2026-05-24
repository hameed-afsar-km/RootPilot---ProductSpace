'use client';
import { motion } from 'framer-motion';
import { Clock, GitBranch, AlertTriangle, TrendingUp, Zap, CheckCircle } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useActiveIncident, useDeployments, useAlerts } from '@/lib/hooks';

interface TimelineEvent {
  time: string; label: string; type: string; description: string;
}

const EVENT_CONFIG: Record<string, { color: string; icon: React.ElementType; bg: string }> = {
  deployment: { color: '#6366f1', icon: GitBranch,     bg: 'rgba(99,102,241,0.12)' },
  alert:      { color: '#ef4444', icon: AlertTriangle, bg: 'rgba(239,68,68,0.12)'  },
  spike:      { color: '#f97316', icon: TrendingUp,    bg: 'rgba(249,115,22,0.12)' },
  ai:         { color: '#a855f7', icon: Zap,           bg: 'rgba(168,85,247,0.12)' },
  recovery:   { color: '#22c55e', icon: CheckCircle,   bg: 'rgba(34,197,94,0.12)'  },
};

export default function TimelinePage() {
  const { data: activeData }     = useActiveIncident();
  const { data: deploymentsData } = useDeployments();
  const { data: alertsData }     = useAlerts();

  const incident  = activeData?.incident;
  const deps      = (deploymentsData?.deployments ?? []).slice(0, 3);
  const alerts    = (alertsData?.alerts ?? []).slice(0, 4);

  // Build synthetic timeline
  const events: TimelineEvent[] = [];
  if (incident) {
    const start = new Date(incident.started_at);
    events.push({ time: start.toLocaleTimeString(), label: 'Incident Started',        type: 'alert',      description: incident.title });
    events.push({ time: new Date(start.getTime() - 2*60000).toLocaleTimeString(), label: 'Deployment Pushed', type: 'deployment', description: incident.trigger ?? 'Deployment event' });
    events.push({ time: new Date(start.getTime() + 1*60000).toLocaleTimeString(), label: 'Latency Spike',     type: 'spike',      description: `P95 latency: ${incident.metrics?.latency_p95 ?? 'N/A'}ms` });
    events.push({ time: new Date(start.getTime() + 2*60000).toLocaleTimeString(), label: 'AI Detection',      type: 'ai',         description: `Anomaly detected — score ${((incident.anomaly_score ?? 0.9)*100).toFixed(0)}%` });
    events.push({ time: new Date(start.getTime() + 3*60000).toLocaleTimeString(), label: 'Root Cause Found',  type: 'ai',         description: `Confidence: ${((incident.confidence ?? 0.9)*100).toFixed(0)}%` });
    alerts.slice(0, 2).forEach((a: any) => {
      events.push({ time: new Date(a.triggered_at).toLocaleTimeString(), label: a.title, type: 'alert', description: a.message });
    });
  } else {
    // Demo healthy timeline
    const now = new Date();
    events.push({ time: new Date(now.getTime() - 4*3600000).toLocaleTimeString(), label: 'System Healthy',     type: 'recovery',   description: 'All services operating normally' });
    events.push({ time: new Date(now.getTime() - 3*3600000).toLocaleTimeString(), label: 'Deployment',         type: 'deployment', description: 'api-gateway v2.9.1 deployed successfully' });
    events.push({ time: new Date(now.getTime() - 2*3600000).toLocaleTimeString(), label: 'Routine Alert',      type: 'alert',      description: 'Memory usage at 72% on analytics-service' });
    events.push({ time: new Date(now.getTime() - 1*3600000).toLocaleTimeString(), label: 'AI Scan',            type: 'ai',         description: 'Anomaly scan completed — no critical issues' });
    events.push({ time: now.toLocaleTimeString(),                                  label: 'All Clear',          type: 'recovery',   description: 'Health score: 98%' });
  }

  events.sort((a, b) => a.time.localeCompare(b.time));

  return (
    <AppShell title="Incident Timeline" subtitle="Chronological event visualization and cascade analysis">
      {!incident && (
        <div className="mb-5 px-5 py-3 flex items-center gap-3"
          style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <Clock size={14} className="text-zinc-500" />
          <p className="text-sm text-zinc-400">No active incident — showing demo timeline. Trigger a simulation for live data.</p>
          <a href="/simulation" className="ml-auto text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 rounded-lg transition-all">
            Open Simulator
          </a>
        </div>
      )}

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[28px] top-0 bottom-0 w-px"
          style={{ background: 'linear-gradient(180deg, rgba(99,102,241,0.4) 0%, rgba(168,85,247,0.2) 100%)' }} />

        <div className="space-y-2">
          {events.map((event, i) => {
            const cfg = EVENT_CONFIG[event.type] ?? EVENT_CONFIG.ai;
            const Icon = cfg.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-4 pl-1">
                {/* Icon node */}
                <div className="relative z-10 w-[56px] shrink-0 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: cfg.bg, border: `2px solid ${cfg.color}50`, boxShadow: `0 0 12px ${cfg.color}40` }}>
                    <Icon size={16} style={{ color: cfg.color }} />
                  </div>
                </div>
                {/* Content */}
                <div className="flex-1 p-4 mb-2 transition-all hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5"
                  style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <p className="text-sm font-semibold text-zinc-200">{event.label}</p>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">{event.time}</span>
                  </div>
                  <p className="text-xs text-zinc-400">{event.description}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}35` }}>
                      {event.type}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
