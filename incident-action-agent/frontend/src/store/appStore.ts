import { create } from 'zustand';
import type { Incident } from '../types/incident';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: number;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface AppState {
  // User authentication
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;

  // Selected repository
  selectedRepo: string | null;
  setSelectedRepo: (repo: string | null) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;

  // Toasts
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  // Filters
  severityFilter: string[];
  statusFilter: string[];
  serviceFilter: string[];
  setSeverityFilter: (severity: string[]) => void;
  setStatusFilter: (status: string[]) => void;
  setServiceFilter: (service: string[]) => void;

  // Selected incident (for detail view)
  selectedIncident: Incident | null;
  setSelectedIncident: (incident: Incident | null) => void;

  // Sidebar state
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  // Theme
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // User authentication
  user: (() => {
    const stored = localStorage.getItem('spa_user');
    return stored ? JSON.parse(stored) : { id: 'demo-1', name: 'Karthik', email: 'saikarthik.mannava@sephora.com', avatar: null };
  })(),
  setUser: (user) => {
    if (user) {
      localStorage.setItem('spa_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('spa_user');
    }
    set({ user });
  },
  logout: () => {
    // Clear all auth data
    localStorage.removeItem('spa_user');
    localStorage.removeItem('spa_token');
    localStorage.removeItem('spa_selected_repo');
    set({ user: null, selectedRepo: null });
    // Redirect to login
    window.location.href = '/';
  },

  // Selected repository
  selectedRepo: localStorage.getItem('spa_selected_repo') || null,
  setSelectedRepo: (repo) => {
    if (repo) {
      localStorage.setItem('spa_selected_repo', repo);
    } else {
      localStorage.removeItem('spa_selected_repo');
    }
    set({ selectedRepo: repo });
  },

  // Notifications
  notifications: [],
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        {
          ...notification,
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now(),
        },
      ],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  // Toasts
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          ...toast,
          id: Math.random().toString(36).substring(7),
        },
      ],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  // Filters
  severityFilter: [],
  statusFilter: [],
  serviceFilter: [],
  setSeverityFilter: (severity) => set({ severityFilter: severity }),
  setStatusFilter: (status) => set({ statusFilter: status }),
  setServiceFilter: (service) => set({ serviceFilter: service }),

  // Selected incident
  selectedIncident: null,
  setSelectedIncident: (incident) => set({ selectedIncident: incident }),

  // Sidebar
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // Theme
  darkMode: false,
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));
