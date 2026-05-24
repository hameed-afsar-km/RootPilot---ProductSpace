'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, AlertTriangle, Search, BrainCircuit, Clock,
  ScrollText, FileText, Map, GitBranch, Play, MessageSquare,
  Activity, ChevronLeft, ChevronRight, Zap, Shield
} from 'lucide-react';
import { useAppStore } from '@/store';
import { useActiveIncident } from '@/lib/hooks';
import clsx from 'clsx';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { href: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/incidents',   icon: AlertTriangle,   label: 'Incidents' },
      { href: '/alerts',      icon: Zap,             label: 'Alerts' },
    ],
  },
  {
    label: 'AI INTELLIGENCE',
    items: [
      { href: '/analyze',     icon: Search,          label: 'Root Cause AI' },
      { href: '/agents',      icon: BrainCircuit,    label: 'AI Agents' },
      { href: '/copilot',     icon: MessageSquare,   label: 'AI Copilot' },
    ],
  },
  {
    label: 'OBSERVABILITY',
    items: [
      { href: '/logs',        icon: ScrollText,      label: 'Live Logs' },
      { href: '/timeline',    icon: Clock,           label: 'Timeline' },
      { href: '/topology',    icon: Map,             label: 'Topology' },
      { href: '/deployments', icon: GitBranch,       label: 'Deployments' },
    ],
  },
  {
    label: 'TOOLS',
    items: [
      { href: '/simulation',  icon: Play,            label: 'Simulator' },
      { href: '/postmortem',  icon: FileText,        label: 'Postmortem' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useAppStore();
  const { data: activeData } = useActiveIncident();
  const incidentActive = activeData?.incident !== null && activeData?.incident !== undefined;

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 64 : 260 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col"
      style={{
        background: 'rgba(10, 10, 18, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 shrink-0" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <div className="relative shrink-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(168,85,247,0.2))',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <Activity size={16} className="text-indigo-300" />
          </div>
          {incidentActive && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          )}
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <p className="text-sm font-bold gradient-text leading-none">RootPilot</p>
              <p className="text-[10px] text-zinc-600 leading-none mt-0.5">AI Incident Intelligence</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active incident banner */}
      <AnimatePresence>
        {incidentActive && !sidebarCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mx-3 mt-3 rounded-xl px-3 py-2 overflow-hidden"
            style={{
              background: 'rgba(239,68,68,0.08)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(239,68,68,0.2)',
            }}
          >
            <div className="flex items-center gap-2">
              <span className="status-dot down" />
              <span className="text-[11px] text-red-300 font-semibold">ACTIVE INCIDENT</span>
            </div>
            <p className="text-[10px] text-red-300/50 mt-0.5 truncate">{activeData?.incident?.title}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold text-zinc-600 px-3 mb-2 tracking-widest uppercase"
                >
                  {section.label}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="flex flex-col gap-1">
            {section.items.map(({ href, icon: Icon, label }) => {
              const active = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link key={href} href={href} className={clsx('nav-item', active && 'active')}
                  title={sidebarCollapsed ? label : undefined}>
                  <Icon size={16} className="shrink-0" />
                  <AnimatePresence>
                    {!sidebarCollapsed && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.1 }} className="truncate">
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {href === '/incidents' && incidentActive && !sidebarCollapsed && (
                    <span className="ml-auto text-[10px] bg-red-500/10 text-red-300 border border-red-500/20 rounded-full px-1.5 py-0.5 font-semibold">
                      1
                    </span>
                  )}
                </Link>
              );
            })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 pb-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-zinc-600 hover:text-zinc-400 hover:bg-white/[0.03] transition-all text-xs mt-3"
        >
          {sidebarCollapsed ? <ChevronRight size={14} /> : <><ChevronLeft size={14} /><span>Collapse</span></>}
        </button>
      </div>
    </motion.aside>
  );
}
