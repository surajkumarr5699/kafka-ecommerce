import { toast as sonnerToast } from 'sonner';

type ToastType = 'success' | 'error' | 'info' | 'warning' | 'loading';

interface ToastOptions {
  duration?: number;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const DEFAULT_DURATIONS = {
  success: 3000,
  error: 5000,
  info: 4000,
  warning: 4000,
  loading: 0, // Infinite until manually dismissed
};

function createToast(type: ToastType) {
  return (message: string, options: ToastOptions = {}) => {
    const duration = options.duration ?? DEFAULT_DURATIONS[type];
    
    return sonnerToast[type](message, {
      duration,
      description: options.description,
      action: options.action ? {
        label: options.action.label,
        onClick: options.action.onClick,
      } : undefined,
      closeButton: true,
    });
  };
}

export const toast = {
  success: createToast('success'),
  error: createToast('error'),
  info: createToast('info'),
  warning: createToast('warning'),
  loading: createToast('loading'),
  dismiss: sonnerToast.dismiss,
  promise: sonnerToast.promise,
};

export default toast;
