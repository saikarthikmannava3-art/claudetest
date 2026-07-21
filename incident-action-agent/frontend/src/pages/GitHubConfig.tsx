import { useState } from 'react';
import { Github, CheckCircle2, XCircle, AlertCircle, ExternalLink } from 'lucide-react';
import axios from 'axios';

export const GitHubConfig = () => {
  const [token, setToken] = useState('');
  const [org, setOrg] = useState('Sephora-US-MarTechData');
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const testConnection = async () => {
    setTesting(true);
    setResult(null);
    setError(null);

    try {
      const response = await axios.post('http://localhost:8000/api/integrations/github/test', {
        token,
        org
      });

      setResult(response.data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message;
      setError(errorMsg);

      // Check if it's SAML error
      if (errorMsg.includes('SAML') || errorMsg.includes('403')) {
        setError('SAML_ERROR');
      }
    } finally {
      setTesting(false);
    }
  };

  const saveConfig = async () => {
    try {
      // Save to backend
      await axios.post('http://localhost:8000/api/integrations/github/configure', {
        token,
        org
      });

      alert('✅ GitHub configured successfully! Refresh your dashboard.');
      window.location.href = '/';
    } catch (err: any) {
      alert('Failed to save: ' + (err.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-teams-purple to-teams-dark-purple p-8">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/10 rounded-xl">
                <Github className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">GitHub Integration</h1>
                <p className="text-white/80 text-sm">Connect your GitHub organization in 2 minutes</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Step 1: Create Token */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-teams-purple text-white rounded-full flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <h3 className="font-semibold text-lg">Create GitHub Token</h3>
              </div>

              <div className="ml-10 space-y-3">
                <p className="text-sm text-gray-600">
                  Generate a Personal Access Token with repo and org permissions
                </p>
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo,read:org&description=SPA%20Dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all"
                >
                  <Github className="w-4 h-4" />
                  Create Token on GitHub
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Step 2: Paste Token */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-teams-purple text-white rounded-full flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <h3 className="font-semibold text-lg">Paste Your Token</h3>
              </div>

              <div className="ml-10 space-y-3">
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none transition-all"
                />

                <input
                  type="text"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  placeholder="GitHub Organization"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none transition-all"
                />

                <button
                  onClick={testConnection}
                  disabled={!token || testing}
                  className="px-6 py-3 bg-teams-purple text-white rounded-lg hover:bg-teams-dark-purple disabled:bg-gray-300 disabled:cursor-not-allowed transition-all font-semibold"
                >
                  {testing ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
            </div>

            {/* Results */}
            {error && error === 'SAML_ERROR' && (
              <div className="ml-10 bg-orange-50 border-2 border-orange-300 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-bold text-orange-900 mb-2">⚠️ SAML Authorization Required</h4>
                    <p className="text-sm text-orange-800 mb-4">
                      Your token needs to be authorized for the Sephora organization:
                    </p>
                    <ol className="text-sm text-orange-900 space-y-2 list-decimal list-inside mb-4">
                      <li>Go to <a href="https://github.com/settings/tokens" target="_blank" className="underline font-semibold">GitHub Tokens</a></li>
                      <li>Find your token and click <strong>"Configure SSO"</strong></li>
                      <li>Click <strong>"Authorize"</strong> next to Sephora-US-MarTechData</li>
                      <li>Come back and click "Test Connection" again</li>
                    </ol>
                    <a
                      href="https://github.com/settings/tokens"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all font-semibold"
                    >
                      Authorize Token Now
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {error && error !== 'SAML_ERROR' && (
              <div className="ml-10 bg-red-50 border-2 border-red-300 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-red-900 mb-1">Connection Failed</h4>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {result && result.success && (
              <div className="ml-10 space-y-4">
                <div className="bg-green-50 border-2 border-green-300 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-bold text-green-900 mb-2">✅ Connection Successful!</h4>
                      <div className="text-sm text-green-800 space-y-1">
                        <p><strong>User:</strong> {result.user?.username}</p>
                        <p><strong>Name:</strong> {result.user?.name}</p>
                        <p><strong>Organization:</strong> {result.org?.name}</p>
                        <p><strong>Access:</strong> {result.org?.accessible ? '✅ Granted' : '❌ Denied'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={saveConfig}
                  className="w-full px-6 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all font-bold text-lg shadow-lg"
                >
                  💾 Save Configuration & Continue
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Need Help?</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Make sure your token has <strong>repo</strong> and <strong>read:org</strong> permissions</li>
            <li>• Classic tokens work better than fine-grained tokens</li>
            <li>• SAML authorization is required for Sephora organization</li>
            <li>• Token should start with <code className="bg-blue-100 px-1 rounded">ghp_</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};
