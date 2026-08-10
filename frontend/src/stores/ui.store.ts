import { create } from 'zustand';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

interface UIStore {
  // Modal/Dialog state
  modals: Record<string, boolean>;
  openModal: (key: string) => void;
  closeModal: (key: string) => void;
  toggleModal: (key: string) => void;

  // Notifications/Toasts
  notifications: Notification[];
  addNotification: (
    message: string,
    type: 'success' | 'error' | 'info' | 'warning',
    duration?: number
  ) => void;
  removeNotification: (id: string) => void;

  // Mobile sidebar state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

/**
 * UI store manages EPHEMERAL application UI state only.
 * This store is NOT persisted (resets on page reload).
 *
 * Owns:
 * - Modal/dialog visibility
 * - Toast/notification visibility
 * - Mobile sidebar visibility
 *
 * Does NOT own:
 * - User data (that's auth.store)
 * - API data (that's React Query)
 * - Business logic state
 *
 * Rule: If data should survive a page reload, it doesn't belong here.
 */
export const useUIStore = create<UIStore>((set) => ({
  // Modal state
  modals: {},
  openModal: (key) =>
    set((state) => ({
      modals: { ...state.modals, [key]: true },
    })),
  closeModal: (key) =>
    set((state) => ({
      modals: { ...state.modals, [key]: false },
    })),
  toggleModal: (key) =>
    set((state) => ({
      modals: { ...state.modals, [key]: !state.modals[key] },
    })),

  // Notifications
  notifications: [],
  addNotification: (message, type, duration = 4000) =>
    set((state) => {
      const id = Math.random().toString(36).substr(2, 9);
      const newNotifications = [...state.notifications, { id, message, type, duration }];

      // Auto-remove notification after duration
      if (duration > 0) {
        setTimeout(() => {
          set((s) => ({
            notifications: s.notifications.filter((n) => n.id !== id),
          }));
        }, duration);
      }

      return { notifications: newNotifications };
    }),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  // Mobile sidebar
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));

