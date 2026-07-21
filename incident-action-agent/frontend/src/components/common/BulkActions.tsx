import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, Square, Trash2, Archive, Download, X } from 'lucide-react';

interface BulkActionsProps<T> {
  items: T[];
  selectedItems: Set<string>;
  onSelectionChange: (selected: Set<string>) => void;
  getId: (item: T) => string;
  actions?: Array<{
    label: string;
    icon: React.ComponentType<any>;
    onClick: (selectedIds: string[]) => void;
    variant?: 'default' | 'danger';
  }>;
}

export const BulkActions = <T,>({
  items,
  selectedItems,
  onSelectionChange,
  getId,
  actions = [],
}: BulkActionsProps<T>) => {
  const allSelected = items.length > 0 && items.every(item => selectedItems.has(getId(item)));
  const someSelected = selectedItems.size > 0 && !allSelected;

  const toggleAll = useCallback(() => {
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(items.map(getId)));
    }
  }, [allSelected, items, getId, onSelectionChange]);

  const clearSelection = useCallback(() => {
    onSelectionChange(new Set());
  }, [onSelectionChange]);

  return (
    <AnimatePresence>
      {selectedItems.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', damping: 25 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
          role="toolbar"
          aria-label="Bulk actions"
        >
          <div className="bg-sephora-black text-white px-6 py-3 rounded-2xl shadow-2xl border border-primary-700 backdrop-blur-xl">
            <div className="flex items-center gap-4">
              {/* Selection count */}
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleAll}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  aria-label={allSelected ? 'Deselect all' : 'Select all'}
                  title={allSelected ? 'Deselect all' : 'Select all'}
                >
                  {allSelected ? (
                    <CheckSquare className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  ) : someSelected ? (
                    <Square className="w-5 h-5 text-accent-gold fill-accent-gold/30" strokeWidth={2} />
                  ) : (
                    <Square className="w-5 h-5" strokeWidth={2} />
                  )}
                </button>
                <span className="text-sm font-medium">
                  {selectedItems.size} selected
                </span>
              </div>

              {/* Divider */}
              <div className="w-px h-6 bg-white/20" />

              {/* Actions */}
              <div className="flex items-center gap-2">
                {actions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={index}
                      onClick={() => action.onClick(Array.from(selectedItems))}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        action.variant === 'danger'
                          ? 'bg-status-error/20 hover:bg-status-error/30 text-status-error'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                      aria-label={action.label}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2} />
                      <span className="hidden sm:inline">{action.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clear selection */}
              <button
                onClick={clearSelection}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors ml-2"
                aria-label="Clear selection"
                title="Clear selection"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Hook for managing bulk selection
export const useBulkSelection = <T,>(items: T[], getId: (item: T) => string) => {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const toggleItem = useCallback((id: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedItems(new Set(items.map(getId)));
  }, [items, getId]);

  const deselectAll = useCallback(() => {
    setSelectedItems(new Set());
  }, []);

  const isSelected = useCallback(
    (id: string) => selectedItems.has(id),
    [selectedItems]
  );

  return {
    selectedItems,
    setSelectedItems,
    toggleItem,
    selectAll,
    deselectAll,
    isSelected,
    selectedCount: selectedItems.size,
  };
};
