import { useState, useCallback, useRef } from 'react';
import { useAppStore } from '../store/appStore';

interface OptimisticUpdate<T> {
  id: string;
  data: T;
  rollback: T;
  timestamp: number;
}

export const useOptimistic = <T>() => {
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, OptimisticUpdate<T>>>(
    new Map()
  );
  const { addToast } = useAppStore();
  const updateTimeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  /**
   * Apply an optimistic update
   * @param id - Unique identifier for this update
   * @param data - New data to show optimistically
   * @param rollback - Original data to restore if operation fails
   * @param operation - Async operation to perform
   * @param onSuccess - Optional callback on success
   * @param onError - Optional callback on error
   */
  const applyOptimistic = useCallback(
    async <R = any>(
      id: string,
      data: T,
      rollback: T,
      operation: () => Promise<R>,
      options?: {
        onSuccess?: (result: R) => void;
        onError?: (error: any) => void;
        successMessage?: string;
        errorMessage?: string;
        autoRollbackDelay?: number; // Auto-rollback if operation takes too long
      }
    ): Promise<R | undefined> => {
      // Apply optimistic update
      setOptimisticUpdates(prev => {
        const newMap = new Map(prev);
        newMap.set(id, {
          id,
          data,
          rollback,
          timestamp: Date.now(),
        });
        return newMap;
      });

      // Set auto-rollback timeout if specified
      if (options?.autoRollbackDelay) {
        const timeout = setTimeout(() => {
          rollbackUpdate(id);
          addToast({
            type: 'warning',
            message: 'Operation timed out. Changes reverted.',
          });
        }, options.autoRollbackDelay);

        updateTimeouts.current.set(id, timeout);
      }

      try {
        // Perform the actual operation
        const result = await operation();

        // Clear timeout
        const timeout = updateTimeouts.current.get(id);
        if (timeout) {
          clearTimeout(timeout);
          updateTimeouts.current.delete(id);
        }

        // Success - commit the optimistic update
        commitUpdate(id);

        if (options?.successMessage) {
          addToast({
            type: 'success',
            message: options.successMessage,
          });
        }

        options?.onSuccess?.(result);
        return result;
      } catch (error) {
        // Error - rollback the optimistic update
        rollbackUpdate(id);

        // Clear timeout
        const timeout = updateTimeouts.current.get(id);
        if (timeout) {
          clearTimeout(timeout);
          updateTimeouts.current.delete(id);
        }

        if (options?.errorMessage) {
          addToast({
            type: 'error',
            message: options.errorMessage,
          });
        } else {
          addToast({
            type: 'error',
            message: 'Operation failed. Changes reverted.',
          });
        }

        options?.onError?.(error);
        return undefined;
      }
    },
    [addToast]
  );

  const commitUpdate = useCallback((id: string) => {
    setOptimisticUpdates(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, []);

  const rollbackUpdate = useCallback((id: string) => {
    setOptimisticUpdates(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, []);

  const getOptimisticData = useCallback(
    (id: string): T | undefined => {
      return optimisticUpdates.get(id)?.data;
    },
    [optimisticUpdates]
  );

  const hasOptimisticUpdate = useCallback(
    (id: string): boolean => {
      return optimisticUpdates.has(id);
    },
    [optimisticUpdates]
  );

  return {
    applyOptimistic,
    commitUpdate,
    rollbackUpdate,
    getOptimisticData,
    hasOptimisticUpdate,
    optimisticUpdates: Array.from(optimisticUpdates.values()),
  };
};
