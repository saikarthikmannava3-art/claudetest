import { useState, useEffect, useCallback } from 'react';

export interface RecentItem {
  id: string;
  type: 'note' | 'meeting' | 'task' | 'page' | 'link' | 'incident';
  title: string;
  url?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

const STORAGE_KEY = 'spa_recent_items';
const MAX_RECENT_ITEMS = 20;

export const useRecentItems = () => {
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);

  // Load recent items from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const items = JSON.parse(stored);
        setRecentItems(items);
      } catch (error) {
        console.error('Failed to load recent items:', error);
      }
    }
  }, []);

  // Save to localStorage whenever recentItems changes
  useEffect(() => {
    if (recentItems.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentItems));
    }
  }, [recentItems]);

  const addRecentItem = useCallback((item: Omit<RecentItem, 'timestamp'>) => {
    setRecentItems(prev => {
      // Remove existing item with same id if it exists
      const filtered = prev.filter(i => i.id !== item.id);

      // Add new item at the beginning
      const newItems = [
        {
          ...item,
          timestamp: Date.now(),
        },
        ...filtered,
      ];

      // Keep only the most recent MAX_RECENT_ITEMS items
      return newItems.slice(0, MAX_RECENT_ITEMS);
    });
  }, []);

  const removeRecentItem = useCallback((id: string) => {
    setRecentItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const clearRecentItems = useCallback(() => {
    setRecentItems([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getRecentItemsByType = useCallback(
    (type: RecentItem['type']) => {
      return recentItems.filter(item => item.type === type);
    },
    [recentItems]
  );

  const getRecentItemsLimited = useCallback(
    (limit: number) => {
      return recentItems.slice(0, limit);
    },
    [recentItems]
  );

  return {
    recentItems,
    addRecentItem,
    removeRecentItem,
    clearRecentItems,
    getRecentItemsByType,
    getRecentItemsLimited,
  };
};
