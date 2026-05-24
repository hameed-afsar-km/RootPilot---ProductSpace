'use client';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  AlertTriangle, Activity, Cpu, MemoryStick, Zap, Server,
  TrendingUp, TrendingDown, Clock, CheckCircle, XCircle, ArrowUpRight
} from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useMetrics, useIncidents, useAlerts, useActiveIncident } from '@/lib/hooks';
import clsx from 'clsx';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip" style={{
      background: 'rgba(15,15,26,0.95)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '10px',
      padding: '10px 14px',
      fontSize: '0.8rem',
    }}>
      <p style={{ color: '#71717a', marginBottom: 4 }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <span style={{ fontWeight: 700 }}>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </p>
      ))}
    </div>
  );
};

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  color: string;
  trend?: number;
  delay?: number;
  critical?: boolean;
}

function MetricCard({ title, value, unit, icon: Icon, color, trend, delay = 0, critical }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="metric-card"
      style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: '14px',
        border: '1px solid rgba(255,255,255,0.06)',
        padding: '1.25rem',
        ...(critical ? { animation: 'pulse 2s ease-in-out infinite' } : {}),
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{
            background: `${color}15`,
            border: `1px solid ${color}25`,
            backdropFilter: 'blur(8px)',
          }}
        >
          <Icon size={17} style={{ color }} />
        </div>
        {trend !== undefined && (
          <div className={clsx('flex items-center gap-1 text-[11px] font-semibold',
            trend > 0 ? 'text-red-400' : 'text-green-400')}>
            {trend > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
      <p className="text-zinc-500 text-xs mb-1">{title}</p>
      <div className="flex items-end gap-1">
        <span className="text-2xl font-bold text-white">{value}</span>
        {unit && <span className="text-zinc-600 text-sm mb-0.5">{unit}</span>}
      </div>
    </motion.div>
  );
}

function ServiceHealthRow({ svc }: { svc: any }) {
  const statusColor = svc.status === 'healthy' ? 'green' : svc.status === 'degraded' ? 'orange' : 'red';
  const colorMap: Record<string, string> = {
    green: '34,197,94',
    orange: '249,115,22',
    red: '239,68,68',
  };
  const textMap: Record<string, string> = {
    green: '#4ade80',
    orange: '#fb923c',
    red: '#f87171',
  };
  const rgb = colorMap[statusColor] ?? '34,197,94';
  const txt = textMap[statusColor] ?? '#4ade80';
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-white/[0.03] last:border-0">
      <span className={`status-dot ${svc.status}`} />
      <span className="text-sm text-zinc-400 flex-1 font-mono text-xs">{svc.service}</span>
      <span className="text-xs text-zinc-600 w-12 text-right">{svc.cpu?.toFixed(1)}%</span>
      <span className="text-xs text-zinc-600 w-14 text-right">{svc.latency_p95?.toFixed(0)}ms</span>
      <span className={clsx('text-xs w-12 text-right font-semibold',
        svc.error_rate > 5 ? 'text-red-400' : svc.error_rate > 1 ? 'text-yellow-400' : 'text-green-400')}>
        {svc.error_rate?.toFixed(2)}%
      </span>
      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium backdrop-blur-sm"
        style={{
          background: `rgba(${rgb},0.1)`,
          color: txt,
          border: `1px solid rgba(${rgb},0.2)`,
        }}>
        {svc.status}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { data: metricsData } = useMetrics();
  const { data: incidentsData } = useIncidents();
  const { data: alertsData } = useAlerts();
  const { data: activeData } = useActiveIncident();

  const g = metricsData?.global ?? {};
  const history = metricsData?.history ?? {};
  const services = metricsData?.services ?? [];
  const healthScore = metricsData?.system_health_score ?? 98;
  const incidentActive = !!activeData?.incident;

  const fmt = (arr: any[]) => (arr ?? []).slice(-30).map((p: any, i: number) => ({
    t: i,
    value: p.value,
  }));

  const alertSummary = alertsData?.summary ?? { critical: 0, high: 0, medium: 0, low: 0 };
  const incidents = incidentsData?.incidents ?? [];
  const activeIncidents = incidents.filter((i: any) => i.status === 'active').length;

  return (
    <AppShell title="Dashboard" subtitle="Real-time infrastructure observability">

      {/* Active incident banner */}
      {incidentActive && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-6 rounded-xl px-5 py-4 flex items-center gap-4 backdrop-blur-md"
          style={{
            background: 'rgba(239,68,68,0.06)',
            border: '1px solid rgba(239,68,68,0.25)',
          }}
        >
          <AlertTriangle size={20} className="text-red-400 shrink-0 animate-pulse" />
          <div className="flex-1">
            <p className="text-red-300 font-semibold text-sm">Active Incident: {activeData?.incident?.title}</p>
            <p className="text-red-300/50 text-xs mt-0.5">{activeData?.incident?.description}</p>
          </div>
          <a href="/analyze" className="text-xs px-4 py-1.5 rounded-lg font-medium transition-all backdrop-blur-sm"
            style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
              color: '#fca5a5',
            }}>
            Analyze →
          </a>
        </motion.div>
      )}

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <MetricCard title="Health Score" value={healthScore} unit="%" icon={Activity}
          color="#22c55e" delay={0} critical={healthScore < 60} />
        <MetricCard title="CPU Usage" value={g.cpu_usage?.toFixed(1) ?? '--'} unit="%"
          icon={Cpu} color="#6366f1" delay={0.05}
          critical={g.cpu_usage > 85} />
        <MetricCard title="Memory" value={g.memory_usage?.toFixed(1) ?? '--'} unit="%"
          icon={MemoryStick} color="#a78bfa" delay={0.1}
          critical={g.memory_usage > 90} />
        <MetricCard title="P95 Latency" value={g.latency_p95?.toFixed(0) ?? '--'} unit="ms"
          icon={Clock} color="#22d3ee" delay={0.15}
          critical={g.latency_p95 > 2000} />
        <MetricCard title="Error Rate" value={g.error_rate?.toFixed(2) ?? '--'} unit="%"
          icon={Zap} color={g.error_rate > 5 ? '#ef4444' : '#f97316'}
          delay={0.2} critical={g.error_rate > 10} />
        <MetricCard title="Active Incidents" value={activeIncidents} icon={AlertTriangle}
          color={activeIncidents > 0 ? '#ef4444' : '#22c55e'}
          delay={0.25} critical={activeIncidents > 0} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Error rate */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="rounded-xl p-5 backdrop-blur-md"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-zinc-400 mb-1">Error Rate</p>
          <p className="text-xs text-zinc-600 mb-4">% over last 30 samples</p>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={fmt(history.error_rate)}>
              <defs>
                <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="t" hide />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="Error Rate" stroke="#ef4444"
                fill="url(#errGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Latency */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="rounded-xl p-5 backdrop-blur-md"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-zinc-400 mb-1">P95 Latency</p>
          <p className="text-xs text-zinc-600 mb-4">milliseconds</p>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={fmt(history.latency_p95)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="t" hide />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="value" name="P95 ms" stroke="#22d3ee"
                strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* CPU */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-xl p-5 backdrop-blur-md"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-zinc-400 mb-1">CPU Usage</p>
          <p className="text-xs text-zinc-600 mb-4">% utilization</p>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={fmt(history.cpu)}>
              <defs>
                <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="t" hide />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="CPU %" stroke="#6366f1"
                fill="url(#cpuGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Services + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Service health table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="rounded-xl p-5 backdrop-blur-md lg:col-span-2"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-zinc-300">Service Health</p>
              <p className="text-xs text-zinc-600 mt-0.5">{services.length} services monitored</p>
            </div>
            <a href="/topology" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Topology <ArrowUpRight size={11} />
            </a>
          </div>
          <div className="flex items-center gap-3 pb-2 mb-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span className="w-2" />
            <span className="text-[10px] text-zinc-600 flex-1">SERVICE</span>
            <span className="text-[10px] text-zinc-600 w-12 text-right">CPU</span>
            <span className="text-[10px] text-zinc-600 w-14 text-right">P95</span>
            <span className="text-[10px] text-zinc-600 w-12 text-right">ERR%</span>
            <span className="text-[10px] text-zinc-600 w-16 text-right">STATUS</span>
          </div>
          {services.slice(0, 8).map((svc: any) => (
            <ServiceHealthRow key={svc.service} svc={svc} />
          ))}
        </motion.div>

        {/* Alert summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="rounded-xl p-5 backdrop-blur-md"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-zinc-300">Alert Summary</p>
            <a href="/alerts" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowUpRight size={11} />
            </a>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Critical', count: alertSummary.critical, cls: 'badge-critical', bar: '#ef4444' },
              { label: 'High', count: alertSummary.high, cls: 'badge-high', bar: '#f97316' },
              { label: 'Medium', count: alertSummary.medium, cls: 'badge-medium', bar: '#facc15' },
              { label: 'Low', count: alertSummary.low, cls: 'badge-low', bar: '#22c55e' },
            ].map(({ label, count, cls, bar }) => (
              <div key={label} className="flex items-center gap-3">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cls} w-16 text-center`}>{label}</span>
                <div className="flex-1 progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(count * 15, 100)}%`, background: bar }} />
                </div>
                <span className="text-sm font-bold text-zinc-300 w-4 text-right">{count}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <p className="text-xs text-zinc-500 mb-3">Recent Incidents</p>
            {incidents.slice(0, 3).map((inc: any) => (
              <div key={inc.id} className="flex items-start gap-2 py-2">
                {inc.status === 'resolved'
                  ? <CheckCircle size={13} className="text-green-400 mt-0.5 shrink-0" />
                  : <XCircle size={13} className="text-red-400 mt-0.5 shrink-0 animate-pulse" />}
                <div>
                  <p className="text-xs text-zinc-300 font-medium leading-tight">{inc.title}</p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">{inc.status}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
