/**
 * localStorage cache utility with TTL (Time To Live)
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // milliseconds
}

export class LocalCache {
  private static getKey(key: string): string {
    return `spa_cache_${key}`;
  }

  /**
   * Set cache with TTL
   * @param key Cache key
   * @param data Data to cache
   * @param ttl Time to live in milliseconds (default: 1 hour)
   */
  static set<T>(key: string, data: T, ttl: number = 60 * 60 * 1000): void {
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        ttl,
      };
      localStorage.setItem(this.getKey(key), JSON.stringify(entry));
    } catch (error) {
      console.warn('Failed to set cache:', error);
    }
  }

  /**
   * Get cached data if not expired
   * @param key Cache key
   * @returns Cached data or null if expired/not found
   */
  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.getKey(key));
      if (!item) return null;

      const entry: CacheEntry<T> = JSON.parse(item);
      const now = Date.now();

      // Check if expired
      if (now - entry.timestamp > entry.ttl) {
        this.remove(key);
        return null;
      }

      return entry.data;
    } catch (error) {
      console.warn('Failed to get cache:', error);
      return null;
    }
  }

  /**
   * Remove specific cache entry
   */
  static remove(key: string): void {
    try {
      localStorage.removeItem(this.getKey(key));
    } catch (error) {
      console.warn('Failed to remove cache:', error);
    }
  }

  /**
   * Clear all SPA caches
   */
  static clearAll(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith('spa_cache_')) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  /**
   * Get cache info (for debugging)
   */
  static getInfo(): { key: string; size: number; age: number }[] {
    const info: { key: string; size: number; age: number }[] = [];
    try {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith('spa_cache_')) {
          const item = localStorage.getItem(key);
          if (item) {
            const entry = JSON.parse(item);
            info.push({
              key: key.replace('spa_cache_', ''),
              size: new Blob([item]).size,
              age: Date.now() - entry.timestamp,
            });
          }
        }
      });
    } catch (error) {
      console.warn('Failed to get cache info:', error);
    }
    return info;
  }
}

/**
 * Cache keys for different data types
 */
export const CacheKeys = {
  GITHUB_REPOS: 'github_repos',
  GITHUB_BRANCHES: (repo: string) => `github_branches_${repo}`,
  BRANCH_HEALTH: (repo: string, branch: string) => `branch_health_${repo}_${branch}`,
  ARCHITECTURE: (repo: string, branch: string) => `architecture_${repo}_${branch}`,
};

/**
 * Cache TTL configurations (in milliseconds)
 */
export const CacheTTL = {
  REPOS: 60 * 60 * 1000, // 1 hour
  BRANCHES: 30 * 60 * 1000, // 30 minutes
  BRANCH_HEALTH: 5 * 60 * 1000, // 5 minutes
  ARCHITECTURE: 30 * 60 * 1000, // 30 minutes
};
