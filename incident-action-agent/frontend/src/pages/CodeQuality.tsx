import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAllServicesQuality, useOverallQuality } from '../hooks/useQuality';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import axios from 'axios';
import { LocalCache, CacheKeys, CacheTTL } from '../utils/cache';
import {
  FileCode,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  FileText,
  Bell,
  GitBranch,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus,
  Github,
  Activity,
  Star
} from 'lucide-react';
import { PinnedReposService } from '../services/pinnedReposService';

export const CodeQuality = () => {
  // Disabled slow hooks for faster page load
  const overall = null;
  const overallLoading = false;
  const services = null;
  const servicesLoading = false;
  // const { data: overall, isLoading: overallLoading } = useOverallQuality();
  // const { data: services, isLoading: servicesLoading } = useAllServicesQuality();

  const [githubRepos, setGithubRepos] = useState<any[]>([]);
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [repoSearchTerm, setRepoSearchTerm] = useState('');
  const [selectedRepos, setSelectedRepos] = useState<string[]>([]);
  const [showActions, setShowActions] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pinnedRepos, setPinnedRepos] = useState<string[]>([]);
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const reposPerPage = 12; // Reduced from 24 for faster rendering

  const toggleRepo = (repo: string) => {
    if (selectedRepos.includes(repo)) {
      setSelectedRepos(selectedRepos.filter((r) => r !== repo));
    } else {
      setSelectedRepos([...selectedRepos, repo]);
    }
  };

  const togglePin = async (fullName: string, name: string, description?: string) => {
    await PinnedReposService.togglePin(fullName, name, description);
    setPinnedRepos(PinnedReposService.getPinnedRepoNames());
  };

  // Load pinned repos on mount
  useEffect(() => {
    const initializePinnedRepos = async () => {
      await PinnedReposService.initialize();
      setPinnedRepos(PinnedReposService.getPinnedRepoNames());
    };
    initializePinnedRepos();
  }, []);

  // Fetch GitHub repos on mount (only -app repos) with cache
  useEffect(() => {
    const fetchGithubRepos = async () => {
      // Try cache first
      const cached = LocalCache.get<any[]>(CacheKeys.GITHUB_REPOS);
      if (cached) {
        setGithubRepos(cached);
        setLoadingGithub(false);
        return;
      }

      setLoadingGithub(true);
      setGithubError(null);
      try {
        const response = await axios.get('http://localhost:8000/api/integrations/github/repos', {
          params: {
            name_filter: '-app'
          }
        });
        if (response.data.success) {
          const repos = response.data.repos || [];
          setGithubRepos(repos);
          // Cache for 1 hour
          LocalCache.set(CacheKeys.GITHUB_REPOS, repos, CacheTTL.REPOS);
        } else {
          setGithubError('Failed to load repositories');
        }
      } catch (error: any) {
        console.error('Failed to fetch GitHub repos:', error);
        setGithubError(error.response?.data?.detail || 'Failed to fetch repositories. Please configure GitHub integration.');
      } finally {
        setLoadingGithub(false);
      }
    };

    fetchGithubRepos();
  }, []);

  // Filter repos based on search and pinned status
  const filteredRepos = githubRepos
    .filter(repo => {
      const matchesSearch =
        repo.name.toLowerCase().includes(repoSearchTerm.toLowerCase()) ||
        repo.description?.toLowerCase().includes(repoSearchTerm.toLowerCase()) ||
        repo.language?.toLowerCase().includes(repoSearchTerm.toLowerCase());

      if (!matchesSearch) return false;
      if (showPinnedOnly) {
        const repoFullName = `Sephora-US-MarTechData/${repo.name}`;
        return pinnedRepos.includes(repoFullName);
      }
      return true;
    })
    .sort((a, b) => {
      // Sort pinned repos first
      const aFullName = `Sephora-US-MarTechData/${a.name}`;
      const bFullName = `Sephora-US-MarTechData/${b.name}`;
      const aIsPinned = pinnedRepos.includes(aFullName);
      const bIsPinned = pinnedRepos.includes(bFullName);

      if (aIsPinned && !bIsPinned) return -1;
      if (!aIsPinned && bIsPinned) return 1;
      return 0;
    });

  // Paginate filtered repos
  const totalPages = Math.ceil(filteredRepos.length / reposPerPage);
  const paginatedRepos = filteredRepos.slice(
    (currentPage - 1) * reposPerPage,
    currentPage * reposPerPage
  );

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [repoSearchTerm]);

  const toggleAll = () => {
    if (selectedRepos.length === filteredRepos.length && filteredRepos.length > 0) {
      setSelectedRepos([]);
    } else {
      setSelectedRepos(filteredRepos.map((repo) => repo.name));
    }
  };

  const handleAction = (action: string, repo: string) => {
    if (action === 'View Code') {
      const repoObj = githubRepos.find(r => r.name === repo);
      if (repoObj) {
        window.open(repoObj.url, '_blank');
      }
    } else if (action === 'Update Logs') {
      const repoObj = githubRepos.find(r => r.name === repo);
      if (repoObj) {
        window.open(`${repoObj.url}/actions`, '_blank');
      }
    } else if (action === 'Create Alert Ticket') {
      window.open(`/jira?repo=${repo}&action=create-alert`, '_blank');
    } else if (action === 'Update README') {
      const repoObj = githubRepos.find(r => r.name === repo);
      if (repoObj) {
        window.open(`${repoObj.url}#readme`, '_blank');
      }
    }
  };

  const handleClearCache = () => {
    LocalCache.clearAll();
    setGithubRepos([]);
    window.location.reload();
  };

  if (overallLoading || loadingGithub) {
    return (
      <div className="p-6">
        <LoadingSpinner className="py-24" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">
            Code Quality & Monitoring
          </h1>
          <p className="text-primary-600">
            Sephora-US-MarTechData repositories - health, metrics, and automated actions
          </p>
        </div>
        <button
          onClick={handleClearCache}
          className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all font-medium flex items-center gap-2"
          title="Clear cache and refresh data"
        >
          <RefreshCw className="w-4 h-4" />
          Clear Cache
        </button>
      </div>

      {/* GitHub Error State */}
      {githubError && (
        <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-900 mb-1">GitHub Integration Required</h3>
              <p className="text-sm text-orange-800 mb-2">{githubError}</p>
              <a
                href="/github/config"
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all text-sm font-semibold"
              >
                <Github className="w-4 h-4" />
                Configure GitHub
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Repository Selection */}
      {githubRepos.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Github className="w-5 h-5 text-teams-purple" />
              <h2 className="text-xl font-semibold text-sephora-black">Sephora-US-MarTechData Repositories</h2>
              <span className="text-sm text-primary-600">
                ({selectedRepos.length} selected{repoSearchTerm && ` / ${filteredRepos.length} filtered`} of {githubRepos.length} total)
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="text"
                placeholder="Search repositories..."
                value={repoSearchTerm}
                onChange={(e) => setRepoSearchTerm(e.target.value)}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none w-64"
              />

              <button
                onClick={() => setShowPinnedOnly(!showPinnedOnly)}
                className={`px-4 py-2 rounded-lg transition-all font-medium text-sm flex items-center gap-2 ${
                  showPinnedOnly
                    ? 'bg-accent-gold text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
                title="Show only pinned repositories"
              >
                <Star className={`w-4 h-4 ${showPinnedOnly ? 'fill-white' : ''}`} />
                {showPinnedOnly ? `Pinned (${pinnedRepos.length})` : 'All Repos'}
              </button>

              <button
                onClick={toggleAll}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all font-medium text-sm"
              >
                {selectedRepos.length === filteredRepos.length && filteredRepos.length > 0 ? 'Deselect All' : 'Select All'}
              </button>

              {selectedRepos.length > 0 && (
                <button className="px-4 py-2 bg-teams-purple text-white rounded-lg hover:bg-teams-dark-purple transition-all font-medium text-sm flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  <span>Bulk Actions ({selectedRepos.length})</span>
                </button>
              )}
            </div>
          </div>

          {filteredRepos.length === 0 && repoSearchTerm && (
            <div className="text-center py-8">
              <p className="text-gray-500">No repositories match "{repoSearchTerm}"</p>
              <button
                onClick={() => setRepoSearchTerm('')}
                className="mt-2 text-sm text-teams-purple hover:underline"
              >
                Clear search
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedRepos.map((repo) => {
              const repoFullName = `Sephora-US-MarTechData/${repo.name}`;
              const isPinned = pinnedRepos.includes(repoFullName);

              return (
                <div
                  key={repo.name}
                  className={`card p-4 cursor-pointer transition-all group ${
                    selectedRepos.includes(repo.name)
                      ? 'ring-2 ring-teams-purple bg-teams-purple/5'
                      : 'hover:shadow-md hover:border-teams-purple/30'
                  }`}
                  onClick={() => toggleRepo(repo.name)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <input
                          type="checkbox"
                          checked={selectedRepos.includes(repo.name)}
                          onChange={() => toggleRepo(repo.name)}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded border-primary-300 text-teams-purple focus:ring-teams-purple"
                        />
                        <h3 className="font-semibold text-sephora-black text-sm">
                          {repo.name}
                        </h3>
                        {isPinned && (
                          <span className="text-xs px-2 py-0.5 bg-accent-gold/20 text-accent-gold font-semibold rounded">
                            Pinned
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-primary-600 line-clamp-2">{repo.description || 'No description'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePin(repoFullName, repo.name, repo.description);
                        }}
                        className={`p-1.5 rounded-lg transition-all ${
                          isPinned
                            ? 'bg-accent-gold text-white'
                            : 'bg-gray-100 text-gray-600 opacity-0 group-hover:opacity-100'
                        }`}
                        title={isPinned ? 'Unpin repository' : 'Pin repository'}
                      >
                        <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-white' : ''}`} />
                      </button>
                      {repo.language && (
                        <span className="px-2 py-1 bg-teams-purple/10 text-teams-purple text-xs font-semibold rounded">
                          {repo.language}
                        </span>
                      )}
                    </div>
                  </div>

                <div className="flex items-center justify-between text-xs mb-3 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-1">
                    <span className="text-primary-600">⭐</span>
                    <span className="font-medium text-sephora-black">{repo.stars || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-primary-600">🔀</span>
                    <span className="font-medium text-sephora-black">{repo.forks || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-primary-600" />
                    <span className="font-medium text-sephora-black">{repo.open_issues || 0}</span>
                  </div>
                </div>

                {/* Quick Actions */}
                {selectedRepos.includes(repo.name) && (
                  <div className="pt-3 border-t border-primary-200 space-y-2">
                    <Link
                      to={`/code-monitoring?repo=${repo.name}`}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full text-left px-3 py-2 text-sm bg-teams-purple/10 hover:bg-teams-purple hover:text-white text-teams-purple rounded-md transition-colors flex items-center space-x-2 font-semibold border border-teams-purple/20"
                    >
                      <Activity className="w-4 h-4" />
                      <span>Open in Code Monitoring</span>
                    </Link>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction('View Code', repo.name);
                      }}
                      className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-teams-purple/10 hover:text-teams-purple rounded-md transition-colors flex items-center space-x-2 font-medium"
                    >
                      <FileCode className="w-4 h-4" />
                      <span>View Code</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction('Update Logs', repo.name);
                      }}
                      className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-teams-purple/10 hover:text-teams-purple rounded-md transition-colors flex items-center space-x-2 font-medium"
                    >
                      <FileText className="w-4 h-4" />
                      <span>View Logs</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction('Create Alert Ticket', repo.name);
                      }}
                      className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-teams-purple/10 hover:text-teams-purple rounded-md transition-colors flex items-center space-x-2 font-medium"
                    >
                      <Bell className="w-4 h-4" />
                      <span>Create Jira Alert</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction('Update README', repo.name);
                      }}
                      className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-teams-purple/10 hover:text-teams-purple rounded-md transition-colors flex items-center space-x-2 font-medium"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Update README</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Showing {(currentPage - 1) * reposPerPage + 1} to {Math.min(currentPage * reposPerPage, filteredRepos.length)} of {filteredRepos.length} repositories
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                >
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page => {
                      // Show first page, last page, current page, and pages around current
                      if (page === 1 || page === totalPages) return true;
                      if (Math.abs(page - currentPage) <= 1) return true;
                      return false;
                    })
                    .map((page, idx, arr) => (
                      <div key={page} className="flex items-center gap-1">
                        {idx > 0 && arr[idx - 1] !== page - 1 && (
                          <span className="px-2 text-gray-400">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-1.5 text-sm rounded-lg transition-all font-medium ${
                            currentPage === page
                              ? 'bg-teams-purple text-white'
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      </div>
                    ))}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detailed Metrics for Selected Repos */}
      {selectedRepos.length > 0 && (
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-sephora-black mb-4">
            Selected Repositories ({selectedRepos.length})
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-teams-purple/5 border-b border-teams-purple/20">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-teams-purple uppercase">
                    Repository
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-teams-purple uppercase">
                    Language
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-teams-purple uppercase">
                    Stars
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-teams-purple uppercase">
                    Forks
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-teams-purple uppercase">
                    Open Issues
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-teams-purple uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-200">
                {githubRepos
                  .filter((repo) => selectedRepos.includes(repo.name))
                  .map((repo) => (
                    <tr key={repo.name} className="hover:bg-teams-purple/5">
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-sephora-black">
                          {repo.name}
                        </p>
                        <p className="text-xs text-primary-600 line-clamp-1">{repo.description || 'No description'}</p>
                      </td>
                      <td className="px-4 py-3">
                        {repo.language ? (
                          <span className="px-2 py-1 bg-teams-purple/10 text-teams-purple text-xs font-semibold rounded">
                            {repo.language}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-primary-700 font-medium">
                        {repo.stars || 0}
                      </td>
                      <td className="px-4 py-3 text-sm text-primary-700 font-medium">
                        {repo.forks || 0}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {repo.open_issues > 0 ? (
                            <AlertTriangle className="w-4 h-4 text-orange-500" />
                          ) : (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          )}
                          <span className="text-sm font-medium text-sephora-black">
                            {repo.open_issues || 0}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => window.open(repo.url, '_blank')}
                            className="p-1.5 hover:bg-teams-purple/10 rounded-md transition-colors"
                            title="View Code"
                          >
                            <FileCode className="w-4 h-4 text-teams-purple" />
                          </button>
                          <button
                            onClick={() => window.open(`${repo.url}/actions`, '_blank')}
                            className="p-1.5 hover:bg-teams-purple/10 rounded-md transition-colors"
                            title="View Logs"
                          >
                            <FileText className="w-4 h-4 text-teams-purple" />
                          </button>
                          <button
                            onClick={() => window.open(`/jira?repo=${repo.name}&action=create-alert`, '_blank')}
                            className="p-1.5 hover:bg-teams-purple/10 rounded-md transition-colors"
                            title="Create Jira Alert"
                          >
                            <Bell className="w-4 h-4 text-teams-purple" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
