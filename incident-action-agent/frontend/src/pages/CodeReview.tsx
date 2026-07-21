import { useState, useEffect } from 'react';
import {
  GitCompare,
  FileCode,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  GitBranch,
  Sparkles,
  Code2,
  FileText,
  Zap,
  Shield,
  Clock,
  Loader2,
  Star,
  Search
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import axios from 'axios';
import { LocalCache, CacheKeys, CacheTTL } from '../utils/cache';
import { PinnedReposService } from '../services/pinnedReposService';

export const CodeReview = () => {
  const [repos, setRepos] = useState<any[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('feature/new-endpoint');
  const [compareEnv, setCompareEnv] = useState('main');
  const [showAISuggestions, setShowAISuggestions] = useState(true);
  const [repoSearchTerm, setRepoSearchTerm] = useState('');
  const [pinnedRepos, setPinnedRepos] = useState<string[]>([]);
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);

  const togglePin = (fullName: string, name: string, description?: string) => {
    const isPinned = PinnedReposService.togglePin(fullName, name, description);
    setPinnedRepos(PinnedReposService.getPinnedRepoNames());
    return isPinned;
  };

  // Load pinned repos on mount
  useEffect(() => {
    setPinnedRepos(PinnedReposService.getPinnedRepoNames());
  }, []);

  // Fetch GitHub repos (only -app repos) with cache
  useEffect(() => {
    const fetchRepos = async () => {
      // Try cache first
      const cached = LocalCache.get<any[]>(CacheKeys.GITHUB_REPOS);
      if (cached) {
        setRepos(cached);
        if (cached.length > 0 && !selectedRepo) {
          setSelectedRepo(cached[0].name);
        }
        setLoadingRepos(false);
        return;
      }

      setLoadingRepos(true);
      try {
        const response = await axios.get('http://localhost:8000/api/integrations/github/repos', {
          params: {
            name_filter: '-app'
          }
        });
        if (response.data.success) {
          const repoList = response.data.repos || [];
          setRepos(repoList);
          // Cache for 1 hour
          LocalCache.set(CacheKeys.GITHUB_REPOS, repoList, CacheTTL.REPOS);
          // Auto-select first repo
          if (repoList.length > 0 && !selectedRepo) {
            setSelectedRepo(repoList[0].name);
          }
        }
      } catch (error) {
        console.error('Failed to fetch repos:', error);
      } finally {
        setLoadingRepos(false);
      }
    };
    fetchRepos();
  }, []);

  // Filter and sort repos based on search and pinned status
  const filteredRepos = repos
    .filter(repo => {
      const matchesSearch =
        repo.name.toLowerCase().includes(repoSearchTerm.toLowerCase()) ||
        repo.description?.toLowerCase().includes(repoSearchTerm.toLowerCase());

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

  const branches = ['feature/new-endpoint', 'bugfix/auth-issue', 'hotfix/critical-fix'];
  const environments = ['dev', 'qa', 'preview', 'main'];

  const codeChanges = {
    files_changed: 12,
    additions: 342,
    deletions: 127,
    commits: 8,
    author: 'John Doe',
    last_push: '2 hours ago'
  };

  const environmentComparison = [
    { env: 'dev', status: 'ahead', commits: 5, health: 'good', tests: 'passing' },
    { env: 'qa', status: 'synced', commits: 0, health: 'good', tests: 'passing' },
    { env: 'preview', status: 'behind', commits: 2, health: 'degraded', tests: 'failing' },
    { env: 'main', status: 'baseline', commits: 0, health: 'excellent', tests: 'passing' },
  ];

  const aiSuggestions = [
    {
      type: 'security',
      severity: 'high',
      title: 'Potential SQL Injection Vulnerability',
      file: 'src/api/users.ts',
      line: 45,
      suggestion: 'Use parameterized queries instead of string concatenation',
      impact: 'Critical security risk'
    },
    {
      type: 'performance',
      severity: 'medium',
      title: 'Inefficient Database Query',
      file: 'src/services/data.ts',
      line: 128,
      suggestion: 'Add database index on user_id column for faster lookups',
      impact: 'Query time reduced by ~70%'
    },
    {
      type: 'quality',
      severity: 'low',
      title: 'Code Duplication Detected',
      file: 'src/utils/validation.ts',
      line: 23,
      suggestion: 'Extract duplicate validation logic into a reusable function',
      impact: 'Improved maintainability'
    },
    {
      type: 'best-practice',
      severity: 'low',
      title: 'Missing Error Handling',
      file: 'src/api/payments.ts',
      line: 67,
      suggestion: 'Add try-catch block for async operations',
      impact: 'Better error resilience'
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-status-error';
      case 'medium': return 'text-status-warning';
      case 'low': return 'text-quality-fair';
      default: return 'text-primary-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'security': return Shield;
      case 'performance': return Zap;
      case 'quality': return TrendingUp;
      case 'best-practice': return CheckCircle2;
      default: return Code2;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2 flex items-center space-x-3">
            <GitCompare className="w-8 h-8 text-accent-gold" />
            <span>Code Review & Analysis</span>
          </h1>
          <p className="text-primary-600">
            Compare environments, review changes, and get AI-powered suggestions
          </p>
        </div>

        <button className="btn-gold flex items-center space-x-2">
          <Sparkles className="w-5 h-5" />
          <span>Run Full Analysis</span>
        </button>
      </div>

      {/* Selection Controls */}
      <div className="card p-6">
        {/* Search and Filter Bar */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-200">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search repositories by name or description..."
              value={repoSearchTerm}
              onChange={(e) => setRepoSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:border-accent-gold focus:ring-2 focus:ring-accent-gold/20 outline-none"
            />
          </div>

          <button
            onClick={() => setShowPinnedOnly(!showPinnedOnly)}
            className={`px-4 py-2 rounded-lg transition-all font-medium text-sm flex items-center gap-2 whitespace-nowrap ${
              showPinnedOnly
                ? 'bg-accent-gold text-white'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            title="Show only pinned repositories"
          >
            <Star className={`w-4 h-4 ${showPinnedOnly ? 'fill-white' : ''}`} />
            {showPinnedOnly ? `Pinned (${pinnedRepos.length})` : 'All Repos'}
          </button>
        </div>

        {/* Repository Selection Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              Repository
              {filteredRepos.length < repos.length && (
                <span className="ml-2 text-xs text-gray-500">
                  ({filteredRepos.length} of {repos.length})
                </span>
              )}
            </label>
            <div className="flex gap-2">
              <select
                value={selectedRepo}
                onChange={(e) => setSelectedRepo(e.target.value)}
                className="flex-1 px-4 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold"
                disabled={loadingRepos}
              >
                {loadingRepos ? (
                  <option>Loading repositories...</option>
                ) : filteredRepos.length === 0 ? (
                  <option>No repositories found</option>
                ) : (
                  filteredRepos.map((repo) => {
                    const repoFullName = `Sephora-US-MarTechData/${repo.name}`;
                    const isPinned = pinnedRepos.includes(repoFullName);
                    return (
                      <option key={repo.name} value={repo.name}>
                        {isPinned ? '⭐ ' : ''}{repo.name}
                      </option>
                    );
                  })
                )}
              </select>

              {selectedRepo && (
                <button
                  onClick={() => {
                    const repo = repos.find(r => r.name === selectedRepo);
                    if (repo) {
                      const repoFullName = `Sephora-US-MarTechData/${repo.name}`;
                      togglePin(repoFullName, repo.name, repo.description);
                    }
                  }}
                  className={`p-2 rounded-lg transition-all ${
                    pinnedRepos.includes(`Sephora-US-MarTechData/${selectedRepo}`)
                      ? 'bg-accent-gold text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                  title={
                    pinnedRepos.includes(`Sephora-US-MarTechData/${selectedRepo}`)
                      ? 'Unpin repository'
                      : 'Pin repository'
                  }
                >
                  <Star
                    className={`w-4 h-4 ${
                      pinnedRepos.includes(`Sephora-US-MarTechData/${selectedRepo}`)
                        ? 'fill-white'
                        : ''
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              Branch to Review
            </label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-4 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold"
            >
              {branches.map((branch) => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              Compare Against
            </label>
            <select
              value={compareEnv}
              onChange={(e) => setCompareEnv(e.target.value)}
              className="w-full px-4 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold"
            >
              {environments.map((env) => (
                <option key={env} value={env}>{env}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Code Changes Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 bg-gradient-to-br from-white to-primary-50 border-l-4 border-accent-gold">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 mb-1">Files Changed</p>
              <p className="text-3xl font-bold text-sephora-black">{codeChanges.files_changed}</p>
            </div>
            <FileText className="w-10 h-10 text-accent-gold opacity-50" />
          </div>
        </div>

        <div className="card p-5 bg-gradient-to-br from-white to-status-success/10 border-l-4 border-status-success">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 mb-1">Additions</p>
              <p className="text-3xl font-bold text-status-success">+{codeChanges.additions}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-status-success opacity-50" />
          </div>
        </div>

        <div className="card p-5 bg-gradient-to-br from-white to-status-error/10 border-l-4 border-status-error">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 mb-1">Deletions</p>
              <p className="text-3xl font-bold text-status-error">-{codeChanges.deletions}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-status-error opacity-50 rotate-180" />
          </div>
        </div>

        <div className="card p-5 bg-gradient-to-br from-white to-status-info/10 border-l-4 border-status-info">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 mb-1">Commits</p>
              <p className="text-3xl font-bold text-status-info">{codeChanges.commits}</p>
            </div>
            <Clock className="w-10 h-10 text-status-info opacity-50" />
          </div>
        </div>
      </div>

      {/* Environment Comparison */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-sephora-black flex items-center space-x-2">
            <GitBranch className="w-5 h-5 text-accent-gold" />
            <span>Environment Comparison</span>
          </h3>
          <span className="text-sm text-primary-600">
            Comparing <span className="font-semibold text-accent-gold">{selectedBranch}</span> against environments
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {environmentComparison.map((env) => (
            <div
              key={env.env}
              className="card p-4 border-2 hover:border-accent-gold transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-sephora-black capitalize">{env.env}</h4>
                <Badge
                  variant="status"
                  value={env.status === 'baseline' ? 'closed' : env.status === 'synced' ? 'resolved' : env.status === 'ahead' ? 'active' : 'investigating'}
                />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-primary-600">Status</span>
                  <span className="font-medium capitalize">{env.status}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600">Commits</span>
                  <span className="font-medium">{env.commits > 0 ? `${env.commits} ${env.status}` : 'Synced'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600">Health</span>
                  <span className={`font-medium ${
                    env.health === 'excellent' ? 'text-status-success' :
                    env.health === 'good' ? 'text-quality-good' :
                    env.health === 'degraded' ? 'text-status-warning' :
                    'text-status-error'
                  }`}>
                    {env.health}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600">Tests</span>
                  <span className={`font-medium ${env.tests === 'passing' ? 'text-status-success' : 'text-status-error'}`}>
                    {env.tests}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI-Powered Suggestions */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-sephora-black flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-accent-gold" />
            <span>AI-Powered Suggestions</span>
            <span className="text-sm font-normal text-primary-600">({aiSuggestions.length} found)</span>
          </h3>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showAISuggestions}
              onChange={(e) => setShowAISuggestions(e.target.checked)}
              className="rounded border-primary-300 text-accent-gold focus:ring-accent-gold"
            />
            <span className="text-sm text-primary-700">Show AI Suggestions</span>
          </label>
        </div>

        {showAISuggestions && (
          <div className="space-y-4">
            {aiSuggestions.map((suggestion, index) => {
              const Icon = getTypeIcon(suggestion.type);
              return (
                <div
                  key={index}
                  className="border border-primary-200 rounded-lg p-4 hover:border-accent-gold transition-all"
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg ${
                      suggestion.severity === 'high' ? 'bg-status-error/10' :
                      suggestion.severity === 'medium' ? 'bg-status-warning/10' :
                      'bg-status-info/10'
                    }`}>
                      <Icon className={`w-6 h-6 ${getSeverityColor(suggestion.severity)}`} />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-sephora-black">{suggestion.title}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant="severity"
                            value={suggestion.severity}
                          />
                          <span className="text-xs text-primary-600 capitalize">{suggestion.type}</span>
                        </div>
                      </div>

                      <p className="text-sm text-primary-700 mb-2">
                        📍 {suggestion.file}:{suggestion.line}
                      </p>

                      <div className="bg-primary-50 rounded-md p-3 mb-2">
                        <p className="text-sm text-primary-800">
                          <span className="font-semibold">Suggestion:</span> {suggestion.suggestion}
                        </p>
                      </div>

                      <p className="text-xs text-primary-600">
                        💡 <span className="font-semibold">Impact:</span> {suggestion.impact}
                      </p>

                      <div className="flex items-center space-x-2 mt-3">
                        <button className="btn-gold text-xs flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Apply Suggestion</span>
                        </button>
                        <button className="btn-secondary text-xs">
                          View Code
                        </button>
                        <button className="btn-secondary text-xs">
                          Ignore
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Initial Analysis */}
      <div className="card p-6 bg-gradient-to-br from-accent-gold/5 to-white border-l-4 border-accent-gold">
        <h3 className="text-xl font-semibold text-sephora-black mb-4 flex items-center space-x-2">
          <FileCode className="w-5 h-5 text-accent-gold" />
          <span>Initial Analysis</span>
        </h3>

        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="w-5 h-5 text-status-success mt-0.5" />
            <div>
              <p className="text-sm font-medium text-sephora-black">Code Quality: Excellent</p>
              <p className="text-xs text-primary-600">All quality gates passing, test coverage at 87%</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-status-warning mt-0.5" />
            <div>
              <p className="text-sm font-medium text-sephora-black">1 Security Issue Found</p>
              <p className="text-xs text-primary-600">Potential SQL injection vulnerability detected</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <TrendingUp className="w-5 h-5 text-quality-good mt-0.5" />
            <div>
              <p className="text-sm font-medium text-sephora-black">Performance Impact: Positive</p>
              <p className="text-xs text-primary-600">Estimated 15% improvement in response time</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Code2 className="w-5 h-5 text-status-info mt-0.5" />
            <div>
              <p className="text-sm font-medium text-sephora-black">Code Complexity: Medium</p>
              <p className="text-xs text-primary-600">Cyclomatic complexity within acceptable range</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
