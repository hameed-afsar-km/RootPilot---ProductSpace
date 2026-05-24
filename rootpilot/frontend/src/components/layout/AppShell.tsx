'use client';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function AppShell({ children, title, subtitle }: AppShellProps) {
  const { sidebarCollapsed } = useAppStore();
  const sidebarW = sidebarCollapsed ? 64 : 260;

  return (
    <motion.main
      animate={{ marginLeft: sidebarW }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="min-h-screen"
      style={{
        paddingTop: '56px',
      }}
    >
      {/* Page header */}
      {title && (
        <div className="px-6 py-5 backdrop-blur-sm" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <motion.h1
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xl font-bold gradient-text"
          >
            {title}
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-sm text-zinc-500 mt-0.5"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      )}

      {/* Page content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="p-6"
      >
        {children}
      </motion.div>
    </motion.main>
  );
}
