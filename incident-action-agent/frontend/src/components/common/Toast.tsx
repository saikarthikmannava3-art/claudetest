import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

export const Toast = () => {
  const { toasts, removeToast } = useAppStore();

  useEffect(() => {
    toasts.forEach((toast) => {
      const duration = toast.duration || 4000;
      const timer = setTimeout(() => {
        removeToast(toast.id);
      }, duration);

      return () => clearTimeout(timer);
    });
  }, [toasts, removeToast]);

  const getIcon = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-status-success" strokeWidth={2} />;
      case 'error':
        return <XCircle className="w-5 h-5 text-status-error" strokeWidth={2} />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-accent-gold" strokeWidth={2} />;
      case 'info':
        return <Info className="w-5 h-5 text-status-info" strokeWidth={2} />;
    }
  };

  const getStyles = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return 'bg-status-success/10 border-status-success/30';
      case 'error':
        return 'bg-status-error/10 border-status-error/30';
      case 'warning':
        return 'bg-accent-gold/10 border-accent-gold/30';
      case 'info':
        return 'bg-status-info/10 border-status-info/30';
    }
  };

  return (
    <div
      className="fixed top-20 right-6 z-[100] space-y-3 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            role="alert"
            aria-atomic="true"
            className={`flex items-start gap-3 px-4 py-3 rounded-xl border-2 shadow-lg backdrop-blur-xl pointer-events-auto min-w-[300px] max-w-md ${getStyles(
              toast.type
            )}`}
          >
            <div className="flex-shrink-0 mt-0.5">{getIcon(toast.type)}</div>
            <p className="flex-1 text-sm font-medium text-sephora-black leading-relaxed">
              {toast.message}
            </p>
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 p-1 hover:bg-sephora-black/10 rounded-lg transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4 text-sephora-black/60" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
