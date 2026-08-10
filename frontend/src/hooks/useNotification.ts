import { useUIStore } from '@stores/ui.store';

/**
 * Convenient hook for showing notifications.
 * Abstracts away UIStore details for cleaner component code.
 */
export function useNotification() {
  const addNotification = useUIStore((state) => state.addNotification);

  return {
    success: (message: string, duration?: number) =>
      addNotification(message, 'success', duration),
    error: (message: string, duration?: number) =>
      addNotification(message, 'error', duration ?? 6000), // Errors show longer
    info: (message: string, duration?: number) =>
      addNotification(message, 'info', duration),
    warning: (message: string, duration?: number) =>
      addNotification(message, 'warning', duration ?? 5000),
  };
}

export default useNotification;
