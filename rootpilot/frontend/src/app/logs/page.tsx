'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollText, Wifi, Filter, Search, Sparkles, X } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useLogs } from '@/lib/hooks';
import { createLogStream } from '@/lib/api';
import clsx from 'clsx';

const LEVEL_CONFIG: Record<string, { cls: string; bg: string }> = {
  INFO:     { cls: 'text-blue-400',   bg: 'rgba(99,102,241,0.04)' },
  WARN:     { cls: 'text-yellow-400', bg: 'rgba(234,179,8,0.04)' },
  ERROR:    { cls: 'text-red-400',    bg: 'rgba(239,68,68,0.04)' },
  CRITICAL: { cls: 'text-purple-400 font-semibold', bg: 'rgba(139,92,246,0.06)' },
};

interface LogEntry {
  id: string; timestamp: string; level: string;
  service: string; message: string; ai_flagged: boolean; ai_reason?: string;
}

export default function LogsPage() {
  const [levelFilter, setLevelFilter] = useState('');
  const [search, setSearch] = useState('');
  const [streaming, setStreaming] = useState(true);
  const [streamLogs, setStreamLogs] = useState<LogEntry[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data } = useLogs({ limit: 80, level: levelFilter || undefined, search: search || undefined });
  const historicalLogs: LogEntry[] = data?.logs ?? [];

  // SSE stream
  useEffect(() => {
    if (!streaming) return;
    const close = createLogStream((log) => {
      setStreamLogs((prev) => [log, ...prev].slice(0, 200));
    });
    return close;
  }, [streaming]);

  const displayLogs = streaming
    ? streamLogs.filter(l =>
        (!levelFilter || l.level === levelFilter) &&
        (!search || l.message.toLowerCase().includes(search.toLowerCase()))
      )
    : historicalLogs;

  return (
    <AppShell title="Live Log Analyzer" subtitle="Real-time log streaming with AI anomaly detection">
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search logs…"
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500/40"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
        </div>

        {/* Level filter */}
        <div className="flex gap-1.5">
          {['', 'INFO', 'WARN', 'ERROR', 'CRITICAL'].map(level => (
            <button key={level} onClick={() => setLevelFilter(level)}
              className={clsx('text-[10px] font-semibold px-2.5 py-1.5 rounded-lg transition-all',
                levelFilter === level ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30' :
                'bg-white/5 text-zinc-500 border border-white/[0.06] hover:text-zinc-300')}>
              {level || 'ALL'}
            </button>
          ))}
        </div>

        {/* Stream toggle */}
        <button onClick={() => setStreaming(!streaming)}
          className={clsx('flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all',
            streaming ? 'bg-green-500/15 text-green-400 border border-green-500/30' :
            'bg-white/5 text-zinc-400 border border-white/[0.06]')}>
          <Wifi size={12} className={streaming ? 'animate-pulse' : ''} />
          {streaming ? 'Streaming' : 'Paused'}
        </button>

        {streaming && streamLogs.length > 0 && (
          <button onClick={() => setStreamLogs([])}
            className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1">
            <X size={11} /> Clear
          </button>
        )}
      </div>

      {/* Log console */}
      <div className="rounded-xl overflow-hidden"
        style={{ fontFamily: 'JetBrains Mono, monospace', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Console header */}
        <div className="flex items-center gap-2 px-4 py-2.5"
          style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/60" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <span className="w-3 h-3 rounded-full bg-green-500/60" />
          </div>
          <span className="text-[10px] text-zinc-500 ml-2">rootpilot-log-console — {displayLogs.length} entries</span>
          {streaming && <span className="ml-auto flex items-center gap-1 text-[10px] text-green-400"><Wifi size={9} className="animate-pulse" /> LIVE</span>}
        </div>

        {/* Logs */}
        <div className="h-[600px] overflow-y-auto p-0">
          <AnimatePresence initial={false}>
            {displayLogs.map((log, i) => {
              const cfg = LEVEL_CONFIG[log.level] ?? LEVEL_CONFIG.INFO;
              return (
                <motion.div key={log.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.15 }}
                  className={clsx('px-4 py-2 border-b text-[11px] hover:bg-white/[0.03] transition-all',
                    log.ai_flagged && 'border-l-2 border-l-yellow-400/60')}
                  style={{ borderBottomColor: 'rgba(255,255,255,0.04)', background: log.ai_flagged ? 'rgba(234,179,8,0.04)' : cfg.bg }}>
                  <div className="flex items-start gap-3">
                    <span className="text-zinc-600 shrink-0 text-[10px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className={clsx('w-16 shrink-0 font-bold uppercase', cfg.cls)}>
                      {log.level}
                    </span>
                    <span className="text-zinc-500 w-28 shrink-0 truncate">{log.service}</span>
                    <span className="text-zinc-300 flex-1 break-all">{log.message}</span>
                    {log.ai_flagged && (
                      <span className="shrink-0 flex items-center gap-1 text-[9px] text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 rounded px-1.5 py-0.5">
                        <Sparkles size={8} /> AI
                      </span>
                    )}
                  </div>
                  {log.ai_flagged && log.ai_reason && (
                    <p className="text-[10px] text-yellow-300/60 mt-1 ml-[calc(3rem+7rem+1.75rem)]">
                      ↳ {log.ai_reason}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {displayLogs.length === 0 && (
            <div className="flex items-center justify-center h-32 text-zinc-600 text-sm">
              No logs match filters
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </AppShell>
  );
}
