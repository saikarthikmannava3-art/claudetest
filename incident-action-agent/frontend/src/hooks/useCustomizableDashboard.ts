import { useState, useEffect, useCallback } from 'react';

export interface DashboardWidget {
  id: string;
  type: string;
  position: number;
  isVisible: boolean;
  size?: 'small' | 'medium' | 'large' | 'full';
  config?: Record<string, any>;
}

interface DashboardLayout {
  userId: string;
  widgets: DashboardWidget[];
  lastModified: number;
}

const STORAGE_KEY_PREFIX = 'spa_dashboard_layout_';

export const useCustomizableDashboard = (userId: string, defaultWidgets: DashboardWidget[]) => {
  const [widgets, setWidgets] = useState<DashboardWidget[]>(defaultWidgets);
  const [isDirty, setIsDirty] = useState(false);

  const storageKey = `${STORAGE_KEY_PREFIX}${userId}`;

  // Load layout from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        const layout: DashboardLayout = JSON.parse(stored);
        // Merge with default widgets to handle new widgets that might have been added
        const mergedWidgets = mergeWidgets(defaultWidgets, layout.widgets);
        setWidgets(mergedWidgets);
      } catch (error) {
        console.error('Failed to load dashboard layout:', error);
      }
    }
  }, [storageKey, defaultWidgets]);

  // Save layout to localStorage
  const saveLayout = useCallback(() => {
    const layout: DashboardLayout = {
      userId,
      widgets,
      lastModified: Date.now(),
    };
    localStorage.setItem(storageKey, JSON.stringify(layout));
    setIsDirty(false);
  }, [userId, widgets, storageKey]);

  // Auto-save when widgets change (debounced)
  useEffect(() => {
    if (isDirty) {
      const timeout = setTimeout(() => {
        saveLayout();
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [isDirty, saveLayout]);

  // Reorder widgets
  const reorderWidgets = useCallback((dragIndex: number, hoverIndex: number) => {
    setWidgets(prevWidgets => {
      const newWidgets = [...prevWidgets];
      const [removed] = newWidgets.splice(dragIndex, 1);
      newWidgets.splice(hoverIndex, 0, removed);
      // Update positions
      return newWidgets.map((widget, index) => ({
        ...widget,
        position: index,
      }));
    });
    setIsDirty(true);
  }, []);

  // Toggle widget visibility
  const toggleWidgetVisibility = useCallback((widgetId: string) => {
    setWidgets(prevWidgets =>
      prevWidgets.map(widget =>
        widget.id === widgetId
          ? { ...widget, isVisible: !widget.isVisible }
          : widget
      )
    );
    setIsDirty(true);
  }, []);

  // Update widget config
  const updateWidgetConfig = useCallback((widgetId: string, config: Record<string, any>) => {
    setWidgets(prevWidgets =>
      prevWidgets.map(widget =>
        widget.id === widgetId
          ? { ...widget, config: { ...widget.config, ...config } }
          : widget
      )
    );
    setIsDirty(true);
  }, []);

  // Update widget size
  const updateWidgetSize = useCallback(
    (widgetId: string, size: DashboardWidget['size']) => {
      setWidgets(prevWidgets =>
        prevWidgets.map(widget =>
          widget.id === widgetId ? { ...widget, size } : widget
        )
      );
      setIsDirty(true);
    },
    []
  );

  // Reset to defaults
  const resetToDefaults = useCallback(() => {
    setWidgets(defaultWidgets);
    localStorage.removeItem(storageKey);
    setIsDirty(false);
  }, [defaultWidgets, storageKey]);

  // Get visible widgets sorted by position
  const visibleWidgets = widgets
    .filter(widget => widget.isVisible)
    .sort((a, b) => a.position - b.position);

  return {
    widgets,
    visibleWidgets,
    reorderWidgets,
    toggleWidgetVisibility,
    updateWidgetConfig,
    updateWidgetSize,
    saveLayout,
    resetToDefaults,
    isDirty,
  };
};

// Helper function to merge default widgets with saved layout
function mergeWidgets(
  defaultWidgets: DashboardWidget[],
  savedWidgets: DashboardWidget[]
): DashboardWidget[] {
  const savedMap = new Map(savedWidgets.map(w => [w.id, w]));

  return defaultWidgets.map(defaultWidget => {
    const saved = savedMap.get(defaultWidget.id);
    if (saved) {
      // Use saved settings but keep default type
      return { ...defaultWidget, ...saved, type: defaultWidget.type };
    }
    return defaultWidget;
  });
}
