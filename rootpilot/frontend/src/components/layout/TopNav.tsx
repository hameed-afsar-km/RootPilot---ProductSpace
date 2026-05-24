'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Settings, RefreshCw, Wifi, Activity, AlertTriangle, Cpu, X, Check, Loader2 } from 'lucide-react';
import { useAppStore } from '@/store';
import { useMetrics, useAlerts, useActiveIncident, useSettings, useUpdateSettings } from '@/lib/hooks';
import clsx from 'clsx';

export default function TopNav() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { sidebarCollapsed } = useAppStore();
  const { data: metricsData } = useMetrics();
  const { data: alertsData } = useAlerts();
  const { data: activeData } = useActiveIncident();

  const { data: settingsData, refetch: refetchSettings } = useSettings();
  const updateSettings = useUpdateSettings();

  const currentModel = settingsData?.settings?.active_model ?? 'gemini-1.5-flash';
  const ollamaHost = settingsData?.settings?.ollama_host ?? 'http://localhost:11434';
  const ollamaConnected = settingsData?.ollama_connected ?? false;

  const [localHost, setLocalHost] = useState(ollamaHost);

  useEffect(() => {
    if (settingsData?.settings?.ollama_host) {
      setLocalHost(settingsData.settings.ollama_host);
    }
  }, [settingsData]);

  const handleModelChange = async (model: string) => {
    await updateSettings.mutateAsync({ model, ollama_host: localHost });
  };

  const handleHostBlur = async () => {
    if (localHost !== ollamaHost) {
      await updateSettings.mutateAsync({ model: currentModel, ollama_host: localHost });
    }
  };

  const healthScore = metricsData?.system_health_score ?? 98;
  const incidentActive = !!activeData?.incident;
  const criticalCount = alertsData?.summary?.critical ?? 0;
  const totalAlerts = alertsData?.total ?? 0;

  const healthColor =
    healthScore >= 85 ? 'text-green-400' :
    healthScore >= 60 ? 'text-yellow-400' : 'text-red-400';

  const sidebarW = sidebarCollapsed ? 64 : 260;

  return (
    <>
      <motion.header
        animate={{ left: sidebarW }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed top-0 right-0 z-30 h-14 flex items-center px-6 gap-3"
        style={{
          background: 'rgba(10, 10, 18, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Active incident alert */}
        {incidentActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg mr-2"
            style={{
              background: 'rgba(239,68,68,0.08)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(239,68,68,0.25)',
            }}
          >
            <AlertTriangle size={13} className="text-red-400 animate-pulse" />
            <span className="text-xs font-semibold text-red-300">
              {activeData?.incident?.title}
            </span>
            <span className="text-[10px] text-red-300/50 uppercase">
              {activeData?.incident?.severity}
            </span>
          </motion.div>
        )}

        <div className="flex-1" />

        {/* Health Score */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <Activity size={13} className={healthColor} />
          <span className="text-xs text-zinc-500">Health</span>
          <span className={clsx('text-xs font-bold', healthColor)}>{healthScore}%</span>
        </div>

        {/* CPU quick stat */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <Cpu size={13} className="text-indigo-400" />
          <span className="text-xs text-zinc-500">CPU</span>
          <span className="text-xs font-bold text-indigo-400">
            {metricsData?.global?.cpu_usage?.toFixed(1) ?? '--'}%
          </span>
        </div>

        {/* Latency */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <RefreshCw size={13} className="text-cyan-400" />
          <span className="text-xs text-zinc-500">P95</span>
          <span className="text-xs font-bold text-cyan-400">
            {metricsData?.global?.latency_p95?.toFixed(0) ?? '--'}ms
          </span>
        </div>

        {/* Settings button */}
        <div className="flex items-center gap-2 ml-2">
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2.5 rounded-lg hover:bg-white/[0.04] transition-all text-zinc-500 hover:text-zinc-300"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}
            title="System Settings"
          >
            <Settings size={15} />
          </button>

          {/* Alert bell */}
          <button
            className="relative p-2.5 rounded-lg hover:bg-white/[0.04] transition-all"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <Bell size={15} className={criticalCount > 0 ? 'text-red-400' : 'text-zinc-500'} />
            {totalAlerts > 0 && (
              <span className="absolute -top-1 -right-1 text-[9px] font-bold bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                {totalAlerts > 9 ? '9+' : totalAlerts}
              </span>
            )}
          </button>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.1)' }}>
          <Wifi size={12} className="text-green-400" />
          <span className="text-[10px] text-green-400/70 font-medium">LIVE</span>
        </div>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ml-1"
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.4), rgba(168,85,247,0.3))',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          SR
        </div>
      </motion.header>

      {/* Settings slide-out drawer */}
      <AnimatePresence>
        {settingsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSettingsOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-[400px] p-6 flex flex-col gap-6"
              style={{
                background: 'rgba(15, 15, 26, 0.95)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '-8px 0 32px rgba(0,0,0,0.4)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Settings size={16} className="text-indigo-400" />
                    System Settings
                  </h2>
                  <p className="text-[10px] text-zinc-600 mt-0.5">Configure model providers & endpoints</p>
                </div>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/[0.04] text-zinc-500 hover:text-zinc-300 transition-all"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Model selection */}
              <div className="flex flex-col gap-3">
                <label className="text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">AI LLM Model</label>
                <div className="flex flex-col gap-2">
                  {/* Gemini Card */}
                  <div
                    onClick={() => handleModelChange('gemini-1.5-flash')}
                    className={clsx(
                      'p-4 rounded-xl cursor-pointer border transition-all flex flex-col gap-1 glass-hover',
                      currentModel === 'gemini-1.5-flash'
                        ? 'border-indigo-500/40'
                        : 'border-white/5 hover:border-white/10'
                    )}
                    style={{
                      background: currentModel === 'gemini-1.5-flash'
                        ? 'rgba(99,102,241,0.08)'
                        : 'rgba(255,255,255,0.02)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-xs text-white">Google Gemini 1.5 Flash</span>
                      {currentModel === 'gemini-1.5-flash' && <Check size={14} className="text-indigo-400" />}
                    </div>
                    <span className="text-[10px] text-zinc-600 leading-relaxed">
                      Default cloud-hosted model. Highly capable reasoning and SRE recommendations.
                    </span>
                  </div>

                  {/* Ollama Card */}
                  <div
                    onClick={() => handleModelChange('gemma2:2b')}
                    className={clsx(
                      'p-4 rounded-xl cursor-pointer border transition-all flex flex-col gap-1 glass-hover',
                      currentModel === 'gemma2:2b'
                        ? 'border-purple-500/40'
                        : 'border-white/5 hover:border-white/10'
                    )}
                    style={{
                      background: currentModel === 'gemma2:2b'
                        ? 'rgba(168,85,247,0.08)'
                        : 'rgba(255,255,255,0.02)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-xs text-white">Local Ollama (gemma2:2b)</span>
                      {currentModel === 'gemma2:2b' && <Check size={14} className="text-purple-400" />}
                    </div>
                    <span className="text-[10px] text-zinc-600 leading-relaxed">
                      Run queries locally on your system using Ollama. Fast and private.
                    </span>
                  </div>
                </div>
              </div>

              {/* Ollama options */}
              <div className="flex flex-col gap-3 p-4 rounded-xl" style={{
                background: 'rgba(255,255,255,0.02)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-500 tracking-wider uppercase">Ollama Status</span>
                  <span
                    className={clsx(
                      'text-[9px] font-bold px-2 py-0.5 rounded-full border',
                      ollamaConnected
                        ? 'bg-green-500/8 border-green-500/20 text-green-400'
                        : 'bg-red-500/8 border-red-500/20 text-red-300'
                    )}
                  >
                    {ollamaConnected ? 'CONNECTED' : 'UNREACHABLE'}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-zinc-600">Host Endpoint URL</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={localHost}
                      onChange={(e) => setLocalHost(e.target.value)}
                      onBlur={handleHostBlur}
                      className="flex-1 px-3 py-2 text-xs rounded-lg text-zinc-300 bg-white/[0.04] border border-white/[0.06] focus:outline-none focus:border-indigo-500/40 font-mono"
                    />
                    <button
                      onClick={() => refetchSettings()}
                      className="p-2 rounded-lg hover:bg-white/[0.04] text-zinc-500 hover:text-zinc-300 border border-white/[0.06] transition-all"
                      title="Refresh status"
                    >
                      <RefreshCw size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-auto flex items-center justify-between text-[10px] text-zinc-600 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="flex items-center gap-1.5">
                  {updateSettings.isPending ? (
                    <><Loader2 size={11} className="animate-spin text-indigo-400" /> Saving changes…</>
                  ) : (
                    <><Check size={11} className="text-green-400" /> All settings saved</>
                  )}
                </span>
                <span>v1.0.0</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
