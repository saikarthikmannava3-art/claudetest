import { useState } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Loader,
  ExternalLink,
  Key,
  Globe,
  Search,
  Plus,
  BookOpen,
} from 'lucide-react';
import axios from 'axios';

interface ConfluenceConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
}

interface ConfluenceSpace {
  key: string;
  name: string;
}

export const ConfluenceConfiguration = () => {
  const [config, setConfig] = useState<ConfluenceConfig>({
    baseUrl: 'https://sephora.atlassian.net/wiki',
    email: 'saikarthik.mannava@sephora.com',
    apiToken: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [spaces, setSpaces] = useState<ConfluenceSpace[]>([]);
  const [connected, setConnected] = useState(false);

  const handleTestConnection = async () => {
    if (!config.apiToken) {
      setError('Please enter your API token');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await axios.post('http://localhost:8000/api/integrations/confluence/test', {
        baseUrl: config.baseUrl,
        email: config.email,
        apiToken: config.apiToken,
      });

      if (response.data.success) {
        setSuccess(`Connected as ${response.data.user.displayName}! Found ${response.data.spaceCount} spaces.`);
        setConnected(true);
        setSpaces(response.data.spaces || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to connect to Confluence');
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">
            Confluence Integration
          </h1>
          <p className="text-primary-600">
            Connect your Confluence workspace to sync documentation and meeting notes
          </p>
        </div>

        <a
          href="https://id.atlassian.com/manage-profile/security/api-tokens"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <Key className="w-4 h-4" />
          Get API Token
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Status Banner */}
      {connected ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-green-900 mb-1">Connected to Confluence</h3>
              <p className="text-sm text-green-700">
                {spaces.length} spaces accessible
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">Not Connected</h3>
              <p className="text-sm text-blue-700 mb-3">
                Create an API token to sync your Confluence pages
              </p>
              <div className="flex gap-3">
                <a
                  href="https://id.atlassian.com/manage-profile/security/api-tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Create API Token
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Setup Instructions */}
      <div className="bg-white border border-primary-200 rounded-xl p-8">
        <h2 className="text-xl font-bold text-sephora-black mb-6">Quick Setup (2 minutes)</h2>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
              1
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sephora-black mb-2">Get Your API Token</h3>
              <p className="text-sm text-primary-600 mb-3">
                Click "Get API Token" above → Create new token → Copy it
              </p>
              <a
                href="https://id.atlassian.com/manage-profile/security/api-tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Open Atlassian Settings
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
              2
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sephora-black mb-2">Paste Token Below</h3>
              <p className="text-sm text-primary-600">
                Copy your new token and paste it in the API Token field
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
              3
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sephora-black mb-2">Test Connection</h3>
              <p className="text-sm text-primary-600">
                Click "Test Connection" and you're done!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Form */}
      <div className="bg-white border border-primary-200 rounded-xl p-8">
        <h2 className="text-xl font-bold text-sephora-black mb-6">Confluence Credentials</h2>

        <div className="space-y-6">
          {/* Base URL */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Globe className="w-4 h-4 inline mr-2" />
              Confluence URL
            </label>
            <input
              type="url"
              value={config.baseUrl}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
            />
            <p className="text-xs text-primary-500 mt-1">Your Sephora Confluence instance</p>
          </div>

          {/* Email (Pre-filled) */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Key className="w-4 h-4 inline mr-2" />
              Email
            </label>
            <input
              type="email"
              value={config.email}
              readOnly
              className="w-full px-4 py-3 bg-primary-50 border border-primary-200 rounded-lg text-primary-900 cursor-not-allowed"
            />
            <p className="text-xs text-primary-500 mt-1">Your Sephora email (read-only)</p>
          </div>

          {/* API Token */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Key className="w-4 h-4 inline mr-2" />
              API Token
            </label>
            <input
              type="password"
              placeholder="ATATT3xFfGF0..."
              value={config.apiToken}
              onChange={(e) => setConfig({ ...config, apiToken: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors font-mono text-sm"
            />
            <p className="text-xs text-primary-500 mt-1">
              From: https://id.atlassian.com/manage-profile/security/api-tokens
            </p>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-700">{success}</p>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={handleTestConnection}
            disabled={loading}
            className="w-full px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Testing Connection...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Test Connection
              </>
            )}
          </button>
        </div>
      </div>

      {/* Spaces */}
      {spaces.length > 0 && (
        <div className="bg-white border border-primary-200 rounded-xl p-8">
          <h2 className="text-xl font-bold text-sephora-black mb-6">
            Your Confluence Spaces ({spaces.length})
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {spaces.map((space) => (
              <div
                key={space.key}
                className="p-4 border border-primary-200 rounded-lg hover:border-accent-gold transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">
                    {space.key.substring(0, 2)}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sephora-black">{space.name}</p>
                    <p className="text-xs text-primary-500">{space.key}</p>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-5 h-5 text-accent-gold rounded focus:ring-accent-gold"
                  />
                </div>
              </div>
            ))}
          </div>

          <button className="mt-6 w-full px-6 py-3 bg-sephora-black text-white font-semibold rounded-xl hover:bg-primary-800 transition-all">
            Save Selected Spaces
          </button>
        </div>
      )}

      {/* Features Preview */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Search className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-sephora-black mb-2">Search Pages</h3>
          <p className="text-sm text-primary-600">
            Search all your Confluence documentation from SPA
          </p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <Plus className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-semibold text-sephora-black mb-2">Create Pages</h3>
          <p className="text-sm text-primary-600">
            Auto-create meeting notes and documentation
          </p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-sephora-black mb-2">Team Docs</h3>
          <p className="text-sm text-primary-600">
            Quick access to runbooks and team knowledge base
          </p>
        </div>
      </div>
    </div>
  );
};
