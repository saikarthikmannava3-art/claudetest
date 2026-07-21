import { useState, useCallback, useRef } from 'react';
import { useAppStore } from '../store/appStore';

interface Action<T> {
  undo: () => void;
  redo: () => void;
  description: string;
  data?: T;
}

export const useUndoRedo = <T = any>(maxHistorySize = 50) => {
  const [history, setHistory] = useState<Action<T>[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const { addToast } = useAppStore();

  const canUndo = currentIndex >= 0;
  const canRedo = currentIndex < history.length - 1;

  const addAction = useCallback(
    (action: Action<T>) => {
      setHistory(prev => {
        // Remove any actions after current index (we're creating a new branch)
        const newHistory = prev.slice(0, currentIndex + 1);
        // Add new action
        newHistory.push(action);
        // Limit history size
        if (newHistory.length > maxHistorySize) {
          newHistory.shift();
          setCurrentIndex(maxHistorySize - 1);
        } else {
          setCurrentIndex(newHistory.length - 1);
        }
        return newHistory;
      });
    },
    [currentIndex, maxHistorySize]
  );

  const undo = useCallback(() => {
    if (!canUndo) {
      addToast({
        type: 'info',
        message: 'Nothing to undo',
      });
      return;
    }

    const action = history[currentIndex];
    action.undo();
    setCurrentIndex(prev => prev - 1);

    addToast({
      type: 'success',
      message: `Undid: ${action.description}`,
      duration: 2000,
    });
  }, [canUndo, currentIndex, history, addToast]);

  const redo = useCallback(() => {
    if (!canRedo) {
      addToast({
        type: 'info',
        message: 'Nothing to redo',
      });
      return;
    }

    const action = history[currentIndex + 1];
    action.redo();
    setCurrentIndex(prev => prev + 1);

    addToast({
      type: 'success',
      message: `Redid: ${action.description}`,
      duration: 2000,
    });
  }, [canRedo, currentIndex, history, addToast]);

  const clear = useCallback(() => {
    setHistory([]);
    setCurrentIndex(-1);
  }, []);

  return {
    addAction,
    undo,
    redo,
    canUndo,
    canRedo,
    clear,
    historySize: history.length,
  };
};

// Example usage helper for creating actions
export const createAction = <T>(
  description: string,
  undoFn: () => void,
  redoFn: () => void,
  data?: T
): Action<T> => ({
  description,
  undo: undoFn,
  redo: redoFn,
  data,
});
