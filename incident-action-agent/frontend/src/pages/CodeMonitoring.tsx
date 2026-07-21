import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Code2,
  Activity,
  FileText,
  Github,
  Loader2,
  AlertCircle,
  Layers,
} from 'lucide-react';
import axios from 'axios';
import { LocalCache, CacheKeys, CacheTTL } from '../utils/cache';
import { BranchSelector } from '../components/code/BranchSelector';
import { BranchHealth } from '../components/code/BranchHealth';
import { DocumentationSync } from '../components/code/DocumentationSync';
import { ArchitectureView } from '../components/code/ArchitectureView';

type TabType = 'analysis' | 'health' | 'docs' | 'architecture';

interface Repository {
  name: string;
  description: string;
  language: string;
  stargazers_count: number;
  updated_at: string;
  html_url: string;
}

export const CodeMonitoring = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('health');
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  // Auto-select repo from URL parameter
  useEffect(() => {
    const repoFromUrl = searchParams.get('repo');
    if (repoFromUrl && repos.length > 0) {
      const repoExists = repos.find(r => r.name === repoFromUrl);
      if (repoExists) {
        setSelectedRepo(repoFromUrl);
      }
    }
  }, [searchParams, repos]);

  // Lazy load repositories - only fetch when needed, with cache
  const fetchRepos = async () => {
    if (repos.length > 0) return; // Already loaded

    // Try cache first
    const cached = LocalCache.get<Repository[]>(CacheKeys.GITHUB_REPOS);
    if (cached) {
      setRepos(cached);
      return;
    }

    setLoadingRepos(true);
    setRepoError(null);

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
      }
    } catch (error: any) {
      console.error('Failed to fetch repos:', error);
      setRepoError('Failed to load repositories');
    } finally {
      setLoadingRepos(false);
    }
  };

  // Auto-fetch repos if repo is in URL
  useEffect(() => {
    const repoFromUrl = searchParams.get('repo');
    if (repoFromUrl) {
      fetchRepos();
    }
  }, []);

  const tabs = [
    {
      id: 'health' as TabType,
      name: 'Branch Health',
      icon: Activity,
      description: 'Monitor branch status and deployment readiness',
    },
    {
      id: 'architecture' as TabType,
      name: 'Architecture',
      icon: Layers,
      description: 'Repository structure, tech stack, and dependencies',
    },
    {
      id: 'docs' as TabType,
      name: 'Documentation Sync',
      icon: FileText,
      description: 'Update README and sync to Confluence',
    },
    {
      id: 'analysis' as TabType,
      name: 'Code Analysis',
      icon: Code2,
      description: 'Code quality metrics and analysis',
    },
  ];

  const getBranchType = (branchName: string | null): 'master' | 'release' | 'feature' => {
    if (!branchName) return 'feature';
    const lower = branchName.toLowerCase();
    if (lower === 'main' || lower === 'master') return 'master';
    if (lower.includes('release') || lower.includes('hotfix')) return 'release';
    return 'feature';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Github className="w-8 h-8 text-teams-purple" />
              Code Monitoring
            </h1>
            <p className="text-gray-600 mt-2">
              Branch-aware code analysis, health monitoring, and documentation management
            </p>
          </div>
        </div>

        {/* Branch Selector */}
        {loadingRepos ? (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-teams-purple" />
              <span className="text-gray-600">Loading repositories...</span>
            </div>
          </div>
        ) : repoError ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-900 font-medium">{repoError}</span>
            </div>
          </div>
        ) : repos.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
            <Github className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Ready to Monitor Code</h3>
            <p className="text-sm text-gray-500 mb-4">Load repositories to start monitoring branches and code health</p>
            <button
              onClick={fetchRepos}
              className="px-6 py-2.5 bg-teams-purple text-white rounded-lg hover:bg-teams-dark-purple transition-all font-medium"
            >
              Load Repositories
            </button>
          </div>
        ) : (
          <BranchSelector
            selectedRepo={selectedRepo}
            selectedBranch={selectedBranch}
            onRepoChange={setSelectedRepo}
            onBranchChange={setSelectedBranch}
            repos={repos}
          />
        )}

        {/* Tabs */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {/* Tab Headers */}
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 px-6 py-4 text-left transition-all relative ${
                      activeTab === tab.id
                        ? 'bg-white text-teams-purple'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-5 h-5 ${
                          activeTab === tab.id ? 'text-teams-purple' : 'text-gray-400'
                        }`}
                      />
                      <div>
                        <p className="font-semibold">{tab.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{tab.description}</p>
                      </div>
                    </div>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-1 bg-teams-purple"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {!selectedRepo || !selectedBranch ? (
              <div className="text-center py-12">
                <Github className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Select a repository and branch to begin</p>
                <p className="text-sm text-gray-400 mt-2">
                  Choose a repository and branch from the selector above to view monitoring data
                </p>
              </div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'health' && (
                  <BranchHealth
                    repo={selectedRepo}
                    branch={selectedBranch}
                    defaultBranch="main"
                  />
                )}

                {activeTab === 'docs' && (
                  <DocumentationSync
                    repo={selectedRepo}
                    branch={selectedBranch}
                    branchType={getBranchType(selectedBranch)}
                  />
                )}

                {activeTab === 'architecture' && (
                  <ArchitectureView
                    repo={selectedRepo}
                    branch={selectedBranch}
                  />
                )}

                {activeTab === 'analysis' && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-12 text-center">
                    <Code2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">
                      Code Analysis Coming Soon
                    </h3>
                    <p className="text-sm text-gray-500">
                      This tab will show code quality metrics, static analysis results, and
                      security scanning for the selected branch.
                    </p>
                    <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg">
                      <span className="text-sm text-gray-700">Currently analyzing:</span>
                      <code className="text-sm font-mono text-teams-purple">
                        {selectedRepo} / {selectedBranch}
                      </code>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeMonitoring;
