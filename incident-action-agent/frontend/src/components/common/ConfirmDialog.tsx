import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => {
  // ESC key to cancel
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onCancel]);

  // Enter key to confirm
  useEffect(() => {
    const handleEnter = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && isOpen) {
        onConfirm();
      }
    };
    window.addEventListener('keydown', handleEnter);
    return () => window.removeEventListener('keydown', handleEnter);
  }, [isOpen, onConfirm]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-sephora-black/60 backdrop-blur-sm z-[999]"
            onClick={onCancel}
          />

          {/* Dialog */}
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white rounded-2xl shadow-2xl border border-primary-100 w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-primary-100">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                        confirmVariant === 'danger'
                          ? 'bg-status-error/10'
                          : 'bg-accent-gold/10'
                      }`}
                    >
                      <AlertTriangle
                        className={`w-5 h-5 ${
                          confirmVariant === 'danger'
                            ? 'text-status-error'
                            : 'text-accent-gold'
                        }`}
                        strokeWidth={2}
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-sephora-black">
                        {title}
                      </h3>
                      <p className="text-sm text-primary-600 mt-1">{message}</p>
                    </div>
                  </div>
                  <button
                    onClick={onCancel}
                    className="flex-shrink-0 p-1 hover:bg-primary-100 rounded-lg transition-colors"
                    aria-label="Close dialog"
                  >
                    <X className="w-4 h-4 text-primary-500" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="px-6 py-4 bg-primary-50/50 flex items-center justify-end gap-3">
                <button
                  onClick={onCancel}
                  className="px-4 py-2 rounded-xl border-2 border-primary-200 hover:border-primary-300 hover:bg-white font-medium text-sm text-sephora-black transition-all"
                >
                  {cancelText}
                </button>
                <button
                  onClick={onConfirm}
                  className={`px-4 py-2 rounded-xl font-semibold text-sm text-white transition-all ${
                    confirmVariant === 'danger'
                      ? 'bg-status-error hover:bg-status-error/90 shadow-sm hover:shadow-md'
                      : 'bg-gradient-to-r from-accent-gold to-accent-light-gold hover:shadow-lg text-sephora-black'
                  }`}
                >
                  {confirmText}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
