import { useState } from 'react';
import {
  FileText,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  RefreshCw,
  GitBranch,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import axios from 'axios';

interface DocumentationSyncProps {
  repo: string;
  branch: string;
  branchType: 'master' | 'release' | 'feature';
}

interface SyncStatus {
  status: 'ready' | 'syncing' | 'synced' | 'failed' | 'branch_changed';
  last_synced_at?: string;
  last_synced_branch?: string;
  confluence_page_url?: string;
  confluence_page_id?: string;
  error_message?: string;
}

export const DocumentationSync: React.FC<DocumentationSyncProps> = ({
  repo,
  branch,
  branchType,
}) => {
  const [readmeContent, setReadmeContent] = useState('');
  const [generating, setGenerating] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    status: 'ready',
  });
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [generatedFromBranch, setGeneratedFromBranch] = useState<string | null>(null);

  const handleGenerateReadme = async () => {
    setGenerating(true);

    try {
      const response = await axios.post(
        `http://localhost:8000/api/integrations/github/generate-readme`,
        {
          org: 'Sephora-US-MarTechData',
          repo,
          branch,
        }
      );

      if (response.data.success) {
        setReadmeContent(response.data.readme_content);
        setGeneratedAt(new Date().toISOString());
        setGeneratedFromBranch(branch);

        // Check if branch has changed since last sync
        if (syncStatus.last_synced_branch && syncStatus.last_synced_branch !== branch) {
          setSyncStatus({
            ...syncStatus,
            status: 'branch_changed',
          });
        } else {
          setSyncStatus({
            ...syncStatus,
            status: 'ready',
          });
        }
      }
    } catch (error: any) {
      console.error('Failed to generate README:', error);
      setSyncStatus({
        status: 'failed',
        error_message: error.response?.data?.detail || 'Failed to generate README',
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleSyncToConfluence = async () => {
    setSyncing(true);
    setSyncStatus({ ...syncStatus, status: 'syncing' });

    try {
      const response = await axios.post(
        `http://localhost:8000/api/integrations/confluence/sync-readme`,
        {
          repo,
          branch,
          readme_content: readmeContent,
          branch_type: branchType,
          generated_at: generatedAt,
        }
      );

      if (response.data.success) {
        setSyncStatus({
          status: 'synced',
          last_synced_at: new Date().toISOString(),
          last_synced_branch: branch,
          confluence_page_url: response.data.page_url,
          confluence_page_id: response.data.page_id,
        });
      }
    } catch (error: any) {
      console.error('Failed to sync to Confluence:', error);
      setSyncStatus({
        status: 'failed',
        error_message: error.response?.data?.detail || 'Failed to sync to Confluence',
      });
    } finally {
      setSyncing(false);
    }
  };

  const getStatusColor = (status: SyncStatus['status']) => {
    switch (status) {
      case 'ready':
        return 'text-blue-600';
      case 'syncing':
        return 'text-yellow-600';
      case 'synced':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'branch_changed':
        return 'text-orange-600';
    }
  };

  const getStatusIcon = (status: SyncStatus['status']) => {
    switch (status) {
      case 'ready':
        return <FileText className="w-5 h-5" />;
      case 'syncing':
        return <Loader2 className="w-5 h-5 animate-spin" />;
      case 'synced':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5" />;
      case 'branch_changed':
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getStatusMessage = (status: SyncStatus['status']) => {
    switch (status) {
      case 'ready':
        return 'Ready to sync';
      case 'syncing':
        return 'Syncing to Confluence...';
      case 'synced':
        return 'Synced to Confluence';
      case 'failed':
        return 'Sync failed';
      case 'branch_changed':
        return 'Branch changed since last sync';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-teams-purple" />
            <h3 className="font-semibold text-gray-900">Documentation Sync</h3>
          </div>
          <div className={`flex items-center gap-2 font-semibold ${getStatusColor(syncStatus.status)}`}>
            {getStatusIcon(syncStatus.status)}
            <span className="text-sm">{getStatusMessage(syncStatus.status)}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Branch Attribution */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Source Repository</p>
              <code className="font-mono text-teams-purple">{repo}</code>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Source Branch</p>
              <div className="flex items-center gap-2">
                <GitBranch className="w-3.5 h-3.5 text-gray-400" />
                <code className="font-mono text-teams-purple">{branch}</code>
                {branchType === 'master' && (
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-semibold">
                    Production
                  </span>
                )}
                {branchType === 'release' && (
                  <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs font-semibold">
                    Release
                  </span>
                )}
                {branchType === 'feature' && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                    Feature
                  </span>
                )}
              </div>
            </div>
            {generatedAt && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Generated At</p>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-gray-700">{new Date(generatedAt).toLocaleString()}</span>
                </div>
              </div>
            )}
            {syncStatus.last_synced_at && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Last Synced</p>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-gray-700">
                    {new Date(syncStatus.last_synced_at).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Branch Changed Warning */}
        {syncStatus.status === 'branch_changed' && (
          <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-orange-900 text-sm">Branch has changed</p>
              <p className="text-xs text-orange-700 mt-1">
                Documentation was last synced from{' '}
                <code className="px-1 bg-orange-100 rounded">{syncStatus.last_synced_branch}</code>{' '}
                but you are now viewing{' '}
                <code className="px-1 bg-orange-100 rounded">{branch}</code>. Re-generate and
                sync to update.
              </p>
            </div>
          </div>
        )}

        {/* Production Branch Warning */}
        {branchType === 'master' && (
          <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-yellow-900 text-sm">Production Branch</p>
              <p className="text-xs text-yellow-700 mt-1">
                You are updating documentation from the production branch. This will affect live,
                customer-facing documentation in Confluence.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerateReadme}
            disabled={generating}
            className="flex-1 px-6 py-3 bg-teams-purple text-white rounded-lg hover:bg-teams-dark-purple disabled:bg-gray-300 disabled:cursor-not-allowed transition-all font-semibold flex items-center justify-center gap-2"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating README...
              </>
            ) : (
              <>
                <RefreshCw className="w-5 h-5" />
                Generate README from {branch}
              </>
            )}
          </button>

          <button
            onClick={handleSyncToConfluence}
            disabled={!readmeContent || syncing || generating}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all font-semibold flex items-center justify-center gap-2"
          >
            {syncing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Sync to Confluence
              </>
            )}
          </button>
        </div>

        {/* README Preview */}
        {readmeContent && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">README Preview</p>
              <div className="text-xs text-gray-500">
                Generated from branch:{' '}
                <code className="px-1 bg-gray-100 rounded font-mono">{generatedFromBranch}</code>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                {readmeContent}
              </pre>
            </div>
          </div>
        )}

        {/* Confluence Link */}
        {syncStatus.status === 'synced' && syncStatus.confluence_page_url && (
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="font-semibold text-green-900 text-sm">Successfully synced</p>
              <p className="text-xs text-green-700 mt-1">
                Documentation updated from branch:{' '}
                <code className="px-1 bg-green-100 rounded">{syncStatus.last_synced_branch}</code>
              </p>
            </div>
            <a
              href={syncStatus.confluence_page_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-medium text-sm flex items-center gap-2"
            >
              View in Confluence
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* Error Message */}
        {syncStatus.status === 'failed' && syncStatus.error_message && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900 text-sm">Sync failed</p>
              <p className="text-xs text-red-700 mt-1">{syncStatus.error_message}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
