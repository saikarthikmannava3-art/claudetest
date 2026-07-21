import { useState, useEffect } from 'react';
import { GitBranch, ChevronDown, Check, AlertCircle, Loader2, Star } from 'lucide-react';
import axios from 'axios';
import { LocalCache, CacheKeys, CacheTTL } from '../../utils/cache';
import { PinnedReposService } from '../../services/pinnedReposService';

interface BranchSelectorProps {
  selectedRepo: string | null;
  selectedBranch: string | null;
  onRepoChange: (repo: string) => void;
  onBranchChange: (branch: string) => void;
  repos: any[];
}

interface Branch {
  name: string;
  protected: boolean;
  commit_sha: string;
  commit_author: string;
  commit_date: string;
  is_default: boolean;
}

export const BranchSelector: React.FC<BranchSelectorProps> = ({
  selectedRepo,
  selectedBranch,
  onRepoChange,
  onBranchChange,
  repos,
}) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [branchError, setBranchError] = useState<string | null>(null);
  const [showRepoDropdown, setShowRepoDropdown] = useState(false);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [repoSearch, setRepoSearch] = useState('');
  const [pinnedRepos, setPinnedRepos] = useState<string[]>([]);

  // Load pinned repos on mount
  useEffect(() => {
    setPinnedRepos(PinnedReposService.getPinnedRepoNames());
  }, []);

  const togglePin = (e: React.MouseEvent, fullName: string, name: string, description?: string) => {
    e.stopPropagation();
    PinnedReposService.togglePin(fullName, name, description);
    setPinnedRepos(PinnedReposService.getPinnedRepoNames());
  };

  // Fetch branches when repo is selected, with cache
  useEffect(() => {
    const fetchBranches = async () => {
      if (!selectedRepo) {
        setBranches([]);
        return;
      }

      // Try cache first
      const cacheKey = CacheKeys.GITHUB_BRANCHES(selectedRepo);
      const cached = LocalCache.get<Branch[]>(cacheKey);
      if (cached) {
        setBranches(cached);
        // Auto-select default branch if no branch selected
        if (!selectedBranch && cached.length > 0) {
          const defaultBranch = cached.find((b: Branch) => b.is_default) || cached[0];
          onBranchChange(defaultBranch.name);
        }
        return;
      }

      setLoadingBranches(true);
      setBranchError(null);

      try {
        const response = await axios.get(
          `http://localhost:8000/api/integrations/github/branches`,
          {
            params: {
              org: 'Sephora-US-MarTechData',
              repo: selectedRepo,
            },
          }
        );

        if (response.data.success) {
          const branchList = response.data.branches || [];
          setBranches(branchList);
          // Cache branches for 30 minutes
          LocalCache.set(cacheKey, branchList, CacheTTL.BRANCHES);

          // Auto-select default branch if no branch selected
          if (!selectedBranch && branchList.length > 0) {
            const defaultBranch = branchList.find((b: Branch) => b.is_default) || branchList[0];
            onBranchChange(defaultBranch.name);
          }
        }
      } catch (error: any) {
        console.error('Failed to fetch branches:', error);
        setBranchError('Failed to load branches');
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchBranches();
  }, [selectedRepo]);

  const handleRepoSelect = (repoName: string) => {
    onRepoChange(repoName);
    setShowRepoDropdown(false);
    // Reset branch when repo changes
    onBranchChange('');
  };

  const handleBranchSelect = (branchName: string) => {
    onBranchChange(branchName);
    setShowBranchDropdown(false);
  };

  const getBranchType = (branchName: string): 'master' | 'release' | 'feature' => {
    const lower = branchName.toLowerCase();
    if (lower === 'main' || lower === 'master') return 'master';
    if (lower.includes('release') || lower.includes('hotfix')) return 'release';
    return 'feature';
  };

  const getBranchTypeColor = (type: 'master' | 'release' | 'feature') => {
    switch (type) {
      case 'master':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'release':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'feature':
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const currentBranchType = selectedBranch ? getBranchType(selectedBranch) : null;

  // Filter repos by search term, sort pinned first, limit to 20 for instant rendering
  const filteredRepos = repos
    .filter(repo => repo.name.toLowerCase().includes(repoSearch.toLowerCase()))
    .sort((a, b) => {
      const aFullName = `Sephora-US-MarTechData/${a.name}`;
      const bFullName = `Sephora-US-MarTechData/${b.name}`;
      const aIsPinned = pinnedRepos.includes(aFullName);
      const bIsPinned = pinnedRepos.includes(bFullName);

      if (aIsPinned && !bIsPinned) return -1;
      if (!aIsPinned && bIsPinned) return 1;
      return 0;
    })
    .slice(0, 20);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Repository Selector */}
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-600 mb-2">
            Repository
          </label>
          <div className="relative">
            <button
              onClick={() => setShowRepoDropdown(!showRepoDropdown)}
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:border-teams-purple focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none transition-all text-left flex items-center justify-between"
            >
              <span className="font-medium text-gray-900">
                {selectedRepo || 'Select repository...'}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            {showRepoDropdown && (
              <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                <div className="p-2 border-b border-gray-200">
                  <input
                    type="text"
                    placeholder="Search repositories..."
                    value={repoSearch}
                    onChange={(e) => setRepoSearch(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {filteredRepos.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-500">No repositories found</div>
                  ) : (
                    <>
                      {filteredRepos.map((repo) => {
                        const repoFullName = `Sephora-US-MarTechData/${repo.name}`;
                        const isPinned = pinnedRepos.includes(repoFullName);

                        return (
                          <button
                            key={repo.name}
                            onClick={() => handleRepoSelect(repo.name)}
                            className="w-full px-4 py-2.5 text-left hover:bg-gray-50 flex items-center justify-between transition-colors group"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-gray-900 text-sm">{repo.name}</p>
                                {isPinned && (
                                  <span className="text-xs px-2 py-0.5 bg-accent-gold/20 text-accent-gold font-semibold rounded">
                                    Pinned
                                  </span>
                                )}
                              </div>
                              {repo.description && (
                                <p className="text-xs text-gray-500 line-clamp-1">{repo.description}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => togglePin(e, repoFullName, repo.name, repo.description)}
                                className={`p-1.5 rounded-lg transition-all ${
                                  isPinned
                                    ? 'bg-accent-gold text-white'
                                    : 'bg-gray-100 text-gray-600 opacity-0 group-hover:opacity-100'
                                }`}
                                title={isPinned ? 'Unpin repository' : 'Pin repository'}
                              >
                                <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-white' : ''}`} />
                              </button>
                              {selectedRepo === repo.name && (
                                <Check className="w-4 h-4 text-teams-purple" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                      {repos.length > filteredRepos.length && (
                        <div className="px-4 py-2 text-xs text-gray-500 bg-gray-50 border-t border-gray-200">
                          Showing {filteredRepos.length} of {repos.length} repositories
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Branch Selector */}
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-600 mb-2">
            Branch {loadingBranches && '(loading...)'}
          </label>
          <div className="relative">
            <button
              onClick={() => !loadingBranches && setShowBranchDropdown(!showBranchDropdown)}
              disabled={!selectedRepo || loadingBranches}
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:border-teams-purple focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none transition-all text-left flex items-center justify-between disabled:bg-gray-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-gray-400" />
                {loadingBranches ? (
                  <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                ) : (
                  <span className="font-medium text-gray-900">
                    {selectedBranch || 'Select branch...'}
                  </span>
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            {showBranchDropdown && !loadingBranches && (
              <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {branchError ? (
                  <div className="px-4 py-3 text-sm text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {branchError}
                  </div>
                ) : branches.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-500">No branches found</div>
                ) : (
                  branches.map((branch) => {
                    const branchType = getBranchType(branch.name);
                    return (
                      <button
                        key={branch.name}
                        onClick={() => handleBranchSelect(branch.name)}
                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 flex items-center justify-between transition-colors group"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <GitBranch className="w-3.5 h-3.5 text-gray-400" />
                            <p className="font-medium text-gray-900 text-sm">{branch.name}</p>
                            {branch.is_default && (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded font-medium">
                                default
                              </span>
                            )}
                            {branch.protected && (
                              <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded font-medium">
                                protected
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {branch.commit_author} • {new Date(branch.commit_date).toLocaleDateString()}
                          </p>
                        </div>
                        {selectedBranch === branch.name && (
                          <Check className="w-4 h-4 text-teams-purple" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Current Selection Status */}
        {selectedRepo && selectedBranch && currentBranchType && (
          <div className="flex-shrink-0">
            <label className="block text-xs font-semibold text-gray-600 mb-2">
              Branch Type
            </label>
            <div
              className={`px-4 py-2.5 border-2 rounded-lg font-semibold text-sm flex items-center gap-2 ${getBranchTypeColor(
                currentBranchType
              )}`}
            >
              {currentBranchType === 'master' && '🏠 Production'}
              {currentBranchType === 'release' && '🚀 Release'}
              {currentBranchType === 'feature' && '🔨 Feature'}
            </div>
          </div>
        )}
      </div>

      {/* Branch Context Banner */}
      {selectedRepo && selectedBranch && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-500">Currently viewing:</span>
            <code className="px-2 py-1 bg-gray-100 text-teams-purple rounded font-mono font-semibold">
              {selectedRepo}
            </code>
            <span className="text-gray-400">/</span>
            <code className="px-2 py-1 bg-gray-100 text-teams-purple rounded font-mono font-semibold">
              {selectedBranch}
            </code>
            {currentBranchType === 'master' && (
              <span className="ml-auto px-2 py-1 bg-green-50 text-green-700 rounded text-xs font-medium">
                ⚠️ Production branch - changes affect live documentation
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
