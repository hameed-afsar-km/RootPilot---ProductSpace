import { create } from 'zustand';

interface AppState {
  // Simulation state
  incidentActive: boolean;
  activeScenario: string | null;
  setIncidentActive: (v: boolean) => void;
  setActiveScenario: (s: string | null) => void;

  // Sidebar
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // AI states
  rcaLoading: boolean;
  setRcaLoading: (v: boolean) => void;
  rcaResult: any | null;
  setRcaResult: (r: any) => void;

  // Metrics snapshot (for cross-page access)
  healthScore: number;
  setHealthScore: (s: number) => void;

  // Alert count
  alertCount: number;
  setAlertCount: (n: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  incidentActive: false,
  activeScenario: null,
  setIncidentActive: (v) => set({ incidentActive: v }),
  setActiveScenario: (s) => set({ activeScenario: s }),

  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  rcaLoading: false,
  setRcaLoading: (v) => set({ rcaLoading: v }),
  rcaResult: null,
  setRcaResult: (r) => set({ rcaResult: r }),

  healthScore: 98,
  setHealthScore: (s) => set({ healthScore: s }),

  alertCount: 0,
  setAlertCount: (n) => set({ alertCount: n }),
}));
