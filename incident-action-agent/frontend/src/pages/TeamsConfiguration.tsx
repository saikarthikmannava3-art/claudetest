import { useState } from 'react';
import {
  Calendar,
  Video,
  Users,
  CheckCircle,
  XCircle,
  Loader,
  ExternalLink,
  Key,
  Shield,
  Clock,
  Mail,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import axios from 'axios';

interface TeamsConfig {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  email: string;
}

interface ConnectionStatus {
  connected: boolean;
  user?: {
    email: string;
    name: string;
  };
  lastSync?: string;
}

export const TeamsConfiguration = () => {
  const [config, setConfig] = useState<TeamsConfig>({
    clientId: '',
    clientSecret: '',
    tenantId: '',
    email: 'saikarthik.mannava@sephora.com', // Pre-filled
  });

  const [status, _setStatus] = useState<ConnectionStatus>({
    connected: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);

  const handleTestConnection = async () => {
    if (!config.clientId || !config.clientSecret || !config.tenantId) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await axios.post('http://localhost:8000/api/integrations/teams/test', {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        tenantId: config.tenantId,
        email: config.email,
      });

      if (response.data.success) {
        setSuccess('Configuration saved! Now click "Connect to Teams" to authorize.');
        setCurrentStep(4);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to test connection');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectToTeams = async () => {
    setLoading(true);
    setError(null);

    try {
      // Get OAuth URL
      const response = await axios.get('http://localhost:8000/api/integrations/teams/auth-url', {
        params: {
          client_id: config.clientId,
          tenant_id: config.tenantId,
        },
      });

      // Redirect to Microsoft login
      window.location.href = response.data.authUrl;
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate auth URL');
      setLoading(false);
    }
  };

  const steps = [
    {
      number: 1,
      title: 'Register Azure AD App',
      description: 'Create an app registration in Azure Portal',
      icon: Shield,
      status: currentStep > 1 ? 'complete' : currentStep === 1 ? 'active' : 'pending',
    },
    {
      number: 2,
      title: 'Get Credentials',
      description: 'Copy Client ID, Secret, and Tenant ID',
      icon: Key,
      status: currentStep > 2 ? 'complete' : currentStep === 2 ? 'active' : 'pending',
    },
    {
      number: 3,
      title: 'Configure SPA',
      description: 'Enter credentials and test connection',
      icon: CheckCircle,
      status: currentStep > 3 ? 'complete' : currentStep === 3 ? 'active' : 'pending',
    },
    {
      number: 4,
      title: 'Authorize Access',
      description: 'Sign in and grant permissions',
      icon: Users,
      status: currentStep > 4 ? 'complete' : currentStep === 4 ? 'active' : 'pending',
    },
  ];

  return (
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">
            Microsoft Teams Integration
          </h1>
          <p className="text-primary-600">
            Connect your Teams calendar and manage meetings from SPA
          </p>
        </div>

        <a
          href="/meetings"
          className="px-4 py-2 bg-primary-100 text-primary-700 font-semibold rounded-xl hover:bg-primary-200 transition-all flex items-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          View Meetings
        </a>
      </div>

      {/* Status Banner */}
      {status.connected ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-green-900 mb-1">Connected to Teams</h3>
              <p className="text-sm text-green-700 mb-2">
                Syncing calendar for: {status.user?.name} ({status.user?.email})
              </p>
              {status.lastSync && (
                <p className="text-xs text-green-600">
                  Last synced: {new Date(status.lastSync).toLocaleString()}
                </p>
              )}
            </div>
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Sync Now
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">Not Connected</h3>
              <p className="text-sm text-blue-700 mb-3">
                Follow the steps below to connect your Microsoft Teams account
              </p>
              <a
                href="https://portal.azure.com/#blade/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/RegisteredApps"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Open Azure Portal
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Setup Steps */}
      <div className="bg-white border border-primary-200 rounded-xl p-8">
        <h2 className="text-xl font-bold text-sephora-black mb-6">Setup Progress</h2>

        <div className="space-y-6">
          {steps.map((step, _idx) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="flex items-start gap-4">
                {/* Step Number */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                    step.status === 'complete'
                      ? 'bg-green-100 text-green-600'
                      : step.status === 'active'
                      ? 'bg-accent-gold text-sephora-black'
                      : 'bg-primary-100 text-primary-400'
                  }`}
                >
                  {step.status === 'complete' ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    step.number
                  )}
                </div>

                {/* Step Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold text-sephora-black">{step.title}</h3>
                  </div>
                  <p className="text-sm text-primary-600">{step.description}</p>

                  {step.number === 1 && step.status === 'active' && (
                    <div className="mt-4 p-4 bg-primary-50 rounded-lg space-y-3">
                      <p className="text-sm font-medium text-primary-700">
                        To create an Azure AD app:
                      </p>
                      <ol className="text-sm text-primary-600 space-y-2 list-decimal list-inside">
                        <li>Go to Azure Portal → App Registrations</li>
                        <li>Click "New registration"</li>
                        <li>Name: "SPA - Sephora Personal Assistant"</li>
                        <li>Account type: Single tenant (Sephora only)</li>
                        <li>Redirect URI: http://localhost:5173/teams/callback</li>
                      </ol>
                      <a
                        href="https://portal.azure.com/#blade/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/RegisteredApps"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium mt-2"
                      >
                        Open Azure Portal
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => setCurrentStep(2)}
                        className="ml-3 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                      >
                        Next: Get Credentials
                        <ArrowRight className="w-4 h-4 inline ml-2" />
                      </button>
                    </div>
                  )}

                  {step.number === 2 && step.status === 'active' && (
                    <div className="mt-4 p-4 bg-primary-50 rounded-lg space-y-3">
                      <p className="text-sm font-medium text-primary-700">
                        From your app registration, copy:
                      </p>
                      <ul className="text-sm text-primary-600 space-y-2 list-disc list-inside">
                        <li>
                          <strong>Application (client) ID</strong> - From Overview page
                        </li>
                        <li>
                          <strong>Directory (tenant) ID</strong> - From Overview page
                        </li>
                        <li>
                          <strong>Client Secret</strong> - Create in "Certificates & secrets"
                        </li>
                      </ul>
                      <button
                        onClick={() => setCurrentStep(3)}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                      >
                        Next: Enter Credentials
                        <ArrowRight className="w-4 h-4 inline ml-2" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Configuration Form */}
      <div className="bg-white border border-primary-200 rounded-xl p-8">
        <h2 className="text-xl font-bold text-sephora-black mb-6">Azure AD Credentials</h2>

        <div className="space-y-6">
          {/* Email (Pre-filled) */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Mail className="w-4 h-4 inline mr-2" />
              Sephora Email
            </label>
            <input
              type="email"
              value={config.email}
              readOnly
              className="w-full px-4 py-3 bg-primary-50 border border-primary-200 rounded-lg text-primary-900 cursor-not-allowed"
            />
            <p className="text-xs text-primary-500 mt-1">Your Sephora email (read-only)</p>
          </div>

          {/* Client ID */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Key className="w-4 h-4 inline mr-2" />
              Client ID (Application ID)
            </label>
            <input
              type="text"
              placeholder="a1b2c3d4-e5f6-7890-abcd-ef1234567890"
              value={config.clientId}
              onChange={(e) => setConfig({ ...config, clientId: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
            />
            <p className="text-xs text-primary-500 mt-1">
              From Azure Portal → App Registration → Overview
            </p>
          </div>

          {/* Tenant ID */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Shield className="w-4 h-4 inline mr-2" />
              Tenant ID (Directory ID)
            </label>
            <input
              type="text"
              placeholder="98765432-dcba-0987-6543-210fedcba098"
              value={config.tenantId}
              onChange={(e) => setConfig({ ...config, tenantId: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
            />
            <p className="text-xs text-primary-500 mt-1">
              From Azure Portal → App Registration → Overview
            </p>
          </div>

          {/* Client Secret */}
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              <Key className="w-4 h-4 inline mr-2" />
              Client Secret
            </label>
            <input
              type="password"
              placeholder="xYz~8Q~AbCdEfGhIjKlMnOpQrStUvWxYz1234567"
              value={config.clientSecret}
              onChange={(e) => setConfig({ ...config, clientSecret: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
            />
            <p className="text-xs text-primary-500 mt-1">
              From Azure Portal → App Registration → Certificates & secrets → New client secret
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

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleTestConnection}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 disabled:bg-primary-300 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Test Connection
                </>
              )}
            </button>

            {currentStep >= 4 && (
              <button
                onClick={handleConnectToTeams}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Video className="w-5 h-5" />
                    Connect to Teams
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Features Preview */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Calendar className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-sephora-black mb-2">Calendar Sync</h3>
          <p className="text-sm text-primary-600">
            Automatically sync all your Outlook and Teams meetings to SPA
          </p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <Video className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-semibold text-sephora-black mb-2">Create Meetings</h3>
          <p className="text-sm text-primary-600">
            Create Teams meetings directly from SPA with one click
          </p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <Clock className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-sephora-black mb-2">Sprint Automation</h3>
          <p className="text-sm text-primary-600">
            Auto-create sprint planning meetings linked to your calendar
          </p>
        </div>
      </div>

      {/* Help Documentation */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white rounded-lg">
            <ExternalLink className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sephora-black mb-2">Need Help?</h3>
            <p className="text-sm text-primary-700 mb-4">
              Full step-by-step guide available in GET_TEAMS_OAUTH.md
            </p>
            <div className="flex gap-3">
              <a
                href="https://portal.azure.com/#blade/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/RegisteredApps"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium inline-flex items-center gap-2"
              >
                Azure Portal
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href="https://learn.microsoft.com/en-us/graph/auth-v2-user"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-white border border-primary-200 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors text-sm font-medium inline-flex items-center gap-2"
              >
                Graph API Docs
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
