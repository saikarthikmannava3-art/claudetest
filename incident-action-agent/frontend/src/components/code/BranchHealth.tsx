import { useState, useEffect } from 'react';
import {
  GitBranch,
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  Clock,
  GitPullRequest,
  Activity,
  TrendingUp,
  TrendingDown,
  Zap,
  XCircle,
} from 'lucide-react';
import axios from 'axios';

interface BranchHealthProps {
  repo: string;
  branch: string;
  defaultBranch?: string;
}

interface BranchHealthData {
  up_to_date: boolean;
  ahead_by: number;
  behind_by: number;
  is_stale: boolean;
  days_since_last_commit: number;
  has_open_pr: boolean;
  pr_number?: number;
  pr_url?: string;
  merge_conflicts_likely: boolean;
  ci_status: 'passing' | 'failing' | 'pending' | 'unknown';
  deployment_ready: boolean;
  last_commit_author: string;
  last_commit_date: string;
  last_commit_message: string;
}

export const BranchHealth: React.FC<BranchHealthProps> = ({
  repo,
  branch,
  defaultBranch = 'main',
}) => {
  const [health, setHealth] = useState<BranchHealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBranchHealth = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get(
          `http://localhost:8000/api/integrations/github/branch-health`,
          {
            params: {
              org: 'Sephora-US-MarTechData',
              repo,
              branch,
              base_branch: defaultBranch,
            },
          }
        );

        if (response.data.success) {
          setHealth(response.data.health);
        }
      } catch (err: any) {
        console.error('Failed to fetch branch health:', err);
        setError('Failed to load branch health');
      } finally {
        setLoading(false);
      }
    };

    if (repo && branch) {
      fetchBranchHealth();
    }
  }, [repo, branch, defaultBranch]);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-20 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !health) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-900 font-medium">{error || 'Failed to load branch health'}</p>
        </div>
      </div>
    );
  }

  const getOverallHealthStatus = (): {
    status: 'excellent' | 'good' | 'warning' | 'critical';
    message: string;
    color: string;
  } => {
    if (health.merge_conflicts_likely || health.ci_status === 'failing') {
      return {
        status: 'critical',
        message: 'Critical issues detected',
        color: 'text-red-600',
      };
    }

    if (health.is_stale || health.behind_by > 10 || !health.deployment_ready) {
      return {
        status: 'warning',
        message: 'Attention needed',
        color: 'text-orange-600',
      };
    }

    if (health.up_to_date && health.ci_status === 'passing' && health.deployment_ready) {
      return {
        status: 'excellent',
        message: 'Ready for deployment',
        color: 'text-green-600',
      };
    }

    return {
      status: 'good',
      message: 'Healthy',
      color: 'text-blue-600',
    };
  };

  const overallHealth = getOverallHealthStatus();

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-teams-purple" />
            <h3 className="font-semibold text-gray-900">Branch Health</h3>
            <code className="px-2 py-1 bg-white text-teams-purple rounded font-mono text-sm">
              {branch}
            </code>
          </div>
          <div className={`flex items-center gap-2 font-semibold ${overallHealth.color}`}>
            {overallHealth.status === 'excellent' && <CheckCircle2 className="w-5 h-5" />}
            {overallHealth.status === 'good' && <CheckCircle2 className="w-5 h-5" />}
            {overallHealth.status === 'warning' && <AlertTriangle className="w-5 h-5" />}
            {overallHealth.status === 'critical' && <XCircle className="w-5 h-5" />}
            <span>{overallHealth.message}</span>
          </div>
        </div>
      </div>

      {/* Health Indicators */}
      <div className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Sync Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase">
              <GitMerge className="w-3.5 h-3.5" />
              <span>Sync Status</span>
            </div>
            <div>
              {health.up_to_date ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">Up to date</span>
                </div>
              ) : (
                <div className="space-y-1">
                  {health.ahead_by > 0 && (
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-700">
                        {health.ahead_by} ahead
                      </span>
                    </div>
                  )}
                  {health.behind_by > 0 && (
                    <div className="flex items-center gap-2">
                      <TrendingDown className="w-4 h-4 text-orange-600" />
                      <span className="text-sm font-medium text-orange-700">
                        {health.behind_by} behind
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Branch Age */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase">
              <Clock className="w-3.5 h-3.5" />
              <span>Last Activity</span>
            </div>
            <div>
              {health.is_stale ? (
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-700">
                    Stale ({health.days_since_last_commit}d)
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">
                    {health.days_since_last_commit}d ago
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* PR Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase">
              <GitPullRequest className="w-3.5 h-3.5" />
              <span>Pull Request</span>
            </div>
            <div>
              {health.has_open_pr ? (
                <a
                  href={health.pr_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:underline"
                >
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">
                    PR #{health.pr_number}
                  </span>
                </a>
              ) : (
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-500">No PR</span>
                </div>
              )}
            </div>
          </div>

          {/* CI Status */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase">
              <Zap className="w-3.5 h-3.5" />
              <span>CI/CD</span>
            </div>
            <div>
              {health.ci_status === 'passing' && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">Passing</span>
                </div>
              )}
              {health.ci_status === 'failing' && (
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm font-medium text-red-700">Failing</span>
                </div>
              )}
              {health.ci_status === 'pending' && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-700">Pending</span>
                </div>
              )}
              {health.ci_status === 'unknown' && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">Unknown</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Warnings */}
        {(health.merge_conflicts_likely || !health.deployment_ready) && (
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            {health.merge_conflicts_likely && (
              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900 text-sm">Merge conflicts likely</p>
                  <p className="text-xs text-red-700 mt-1">
                    This branch may have conflicts with {defaultBranch}. Review before merging.
                  </p>
                </div>
              </div>
            )}
            {!health.deployment_ready && (
              <div className="flex items-start gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900 text-sm">Not deployment ready</p>
                  <p className="text-xs text-orange-700 mt-1">
                    Branch needs review or CI must pass before deployment.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Last Commit Info */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Last Commit</p>
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-900">{health.last_commit_message}</p>
            <p className="text-xs text-gray-600">
              by {health.last_commit_author} •{' '}
              {new Date(health.last_commit_date).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
