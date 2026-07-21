/**
 * Pinned Repositories Service - Manage pinned repos via SPA backend API
 */
import axios from 'axios';

interface PinnedRepo {
  full_name: string; // e.g., "Sephora-US-MarTechData/repo-name"
  name: string;
  description?: string;
  pinned_at: string;
}

const API_BASE = 'http://localhost:8000/api';

// In-memory cache for pinned repos
let cachedPinnedRepos: PinnedRepo[] = [];
let cacheLoaded = false;

export class PinnedReposService {
  /**
   * Get auth token from localStorage
   */
  private static getAuthToken(): string | null {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.token || null;
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Get all pinned repositories from backend
   */
  static async getPinnedRepos(): Promise<PinnedRepo[]> {
    try {
      const token = this.getAuthToken();
      if (!token) {
        return cachedPinnedRepos; // Return cache if not logged in
      }

      const response = await axios.get(`${API_BASE}/pinned-repos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        cachedPinnedRepos = response.data.pinned_repos || [];
        cacheLoaded = true;
        return cachedPinnedRepos;
      }

      return cachedPinnedRepos;
    } catch (error) {
      console.error('Failed to fetch pinned repos:', error);
      return cachedPinnedRepos; // Return cache on error
    }
  }

  /**
   * Check if a repo is pinned
   */
  static isRepoPinned(fullName: string): boolean {
    return cachedPinnedRepos.some(repo => repo.full_name === fullName);
  }

  /**
   * Toggle pin status (pin or unpin)
   */
  static async togglePin(fullName: string, name: string, description?: string): Promise<boolean> {
    try {
      const token = this.getAuthToken();
      if (!token) {
        console.warn('Not logged in, cannot pin repos');
        return false;
      }

      const response = await axios.post(
        `${API_BASE}/pinned-repos/toggle`,
        {
          full_name: fullName,
          name,
          description
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        cachedPinnedRepos = response.data.pinned_repos || [];
        return response.data.is_pinned;
      }

      return false;
    } catch (error) {
      console.error('Failed to toggle pin:', error);
      return false;
    }
  }

  /**
   * Get pinned repo names for quick filtering (synchronous)
   */
  static getPinnedRepoNames(): string[] {
    return cachedPinnedRepos.map(repo => repo.full_name);
  }

  /**
   * Get count of pinned repos
   */
  static getPinnedCount(): number {
    return cachedPinnedRepos.length;
  }

  /**
   * Initialize - load pinned repos from backend
   */
  static async initialize(): Promise<void> {
    if (!cacheLoaded) {
      await this.getPinnedRepos();
    }
  }
}
