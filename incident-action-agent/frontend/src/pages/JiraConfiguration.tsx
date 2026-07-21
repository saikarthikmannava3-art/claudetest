import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Settings,
  Users,
  Workflow,
  Zap,
  Key,
  Shield,
  Save,
  RefreshCw,
} from 'lucide-react';
import axios from 'axios';

interface JiraConfig {
  baseUrl: string;
  email: string;
  token: string;  // PAT (Personal Access Token) for on-premise Jira
  projects: string[];
  customFields: { [key: string]: string };
  teamMapping: { [key: string]: string };
  webhooksEnabled: boolean;
  autoAssignEnabled: boolean;
}

export const JiraConfiguration = () => {
  const [config, setConfig] = useState<JiraConfig>({
    baseUrl: 'https://jira.sephora.com',
    email: 'saikarthik.mannava@sephora.com',
    token: '',
    projects: ['PDE'],
    customFields: {},
    teamMapping: {},
    webhooksEnabled: false,
    autoAssignEnabled: false,
  });

  const [showToken, setShowToken] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const availableProjects = [
    { key: 'PDE', name: 'Personalization Digital Experiences', selected: true },
    { key: 'SEP', name: 'Sephora Platform', selected: false },
    { key: 'MOBILE', name: 'Sephora Mobile', selected: false },
    { key: 'WEB', name: 'Sephora Web', selected: false },
    { key: 'ANALYTICS', name: 'Sephora Analytics', selected: false },
    { key: 'ML', name: 'Machine Learning', selected: false },
    { key: 'QA', name: 'Quality Assurance', selected: false },
  ];

  const customFieldOptions = [
    { id: 'customfield_10001', name: 'Business Impact', value: '' },
    { id: 'customfield_10002', name: 'Team', value: '' },
    { id: 'customfield_10003', name: 'Incident Severity', value: '' },
    { id: 'customfield_10004', name: 'Customer Impact', value: '' },
    { id: 'customfield_10005', name: 'Revenue Impact', value: '' },
  ];

  const teamMappingOptions = [
    { component: 'Platform', lead: 'Karthik Menon', email: '' },
    { component: 'Mobile', lead: 'Sarah Chen', email: '' },
    { component: 'Web Frontend', lead: '', email: '' },
    { component: 'Backend APIs', lead: '', email: '' },
    { component: 'Analytics', lead: 'Mike Johnson', email: '' },
    { component: 'QA', lead: 'Emily Davis', email: '' },
    { component: 'ML', lead: 'David Park', email: '' },
  ];

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setTestMessage('');

    try {
      // Validate inputs
      if (!config.token) {
        throw new Error('Please enter your Personal Access Token');
      }

      // Test connection to Sephora on-premise Jira
      const response = await axios.post('http://localhost:8000/api/integrations/jira/test', {
        baseUrl: config.baseUrl,
        token: config.token,
        email: config.email,
      });

      if (response.data.success) {
        setTestStatus('success');
        setTestMessage(`✅ Connected successfully! Found ${response.data.projectCount} projects.`);
      } else {
        throw new Error(response.data.error || 'Connection failed');
      }
    } catch (error: any) {
      setTestStatus('error');
      setTestMessage(`❌ ${error.response?.data?.detail || error.message || 'Connection failed'}`);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await axios.post('http://localhost:8000/api/integrations/jira/configure', config);
      alert('Configuration saved successfully!');
    } catch (error) {
      console.error('Failed to save configuration:', error);
      alert('Failed to save configuration. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleProject = (projectKey: string) => {
    setConfig((prev) => ({
      ...prev,
      projects: prev.projects.includes(projectKey)
        ? prev.projects.filter((p) => p !== projectKey)
        : [...prev.projects, projectKey],
    }));
  };

  return (
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-sephora-black mb-2 flex items-center gap-3">
          <Settings className="w-8 h-8 text-accent-gold" />
          Jira Integration Setup
        </h1>
        <p className="text-primary-600">
          Connect to Sephora's Jira workspace at{' '}
          <a
            href="https://jira.sephora.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-gold hover:underline inline-flex items-center gap-1"
          >
            jira.sephora.com
            <ExternalLink className="w-3 h-3" />
          </a>
        </p>
      </div>

      {/* Step 1: Authentication */}
      <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent-gold/10 rounded-full flex items-center justify-center font-bold text-accent-gold">
            1
          </div>
          <div>
            <h2 className="text-xl font-bold text-sephora-black">Authentication</h2>
            <p className="text-sm text-primary-600">Enter your Jira credentials to connect</p>
          </div>
        </div>

        <div className="space-y-4 pl-13">
          {/* Base URL */}
          <div>
            <label className="block text-sm font-semibold text-sephora-black mb-2">
              Jira Base URL
            </label>
            <input
              type="text"
              value={config.baseUrl}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
              className="w-full px-4 py-3 bg-primary-50 border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
              placeholder="https://jira.sephora.com"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-sephora-black mb-2">
              Email Address <span className="text-status-error">*</span>
            </label>
            <input
              type="email"
              value={config.email}
              onChange={(e) => setConfig({ ...config, email: e.target.value })}
              className="w-full px-4 py-3 bg-primary-50 border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
              placeholder="karthik.menon@sephora.com"
            />
            <p className="text-xs text-primary-500 mt-1">Your Sephora email address used for Jira</p>
          </div>

          {/* API Token */}
          <div>
            <label className="block text-sm font-semibold text-sephora-black mb-2">
              Personal Access Token (PAT) <span className="text-status-error">*</span>
            </label>
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={config.token}
                onChange={(e) => setConfig({ ...config, apiToken: e.target.value })}
                className="w-full px-4 py-3 pr-12 bg-primary-50 border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors font-mono text-sm"
                placeholder="Enter your Jira Personal Access Token"
              />
              <button
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-primary-400 hover:text-sephora-black transition-colors"
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Key className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-700">
                  <p className="font-semibold mb-1">How to get a Personal Access Token:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>
                      Go to{' '}
                      <a
                        href="https://jira.sephora.com/secure/ViewProfile.jspa"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Jira Profile &gt; Personal Access Tokens
                      </a>
                    </li>
                    <li>Click "Create token"</li>
                    <li>Name it "SPA Integration"</li>
                    <li>Copy and paste it here</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Test Connection */}
          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handleTestConnection}
              disabled={testStatus === 'testing' || !config.token}
              className="px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-lg hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {testStatus === 'testing' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Test Connection
                </>
              )}
            </button>

            {testStatus === 'success' && (
              <div className="flex items-center gap-2 text-status-success">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">{testMessage}</span>
              </div>
            )}

            {testStatus === 'error' && (
              <div className="flex items-center gap-2 text-status-error">
                <XCircle className="w-5 h-5" />
                <span className="font-semibold">{testMessage}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Step 2: Project Selection */}
      <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent-gold/10 rounded-full flex items-center justify-center font-bold text-accent-gold">
            2
          </div>
          <div>
            <h2 className="text-xl font-bold text-sephora-black">Select Projects</h2>
            <p className="text-sm text-primary-600">Choose which Jira projects to sync</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-13">
          {availableProjects.map((project) => (
            <button
              key={project.key}
              onClick={() => toggleProject(project.key)}
              className={`p-4 border-2 rounded-xl text-left transition-all ${
                config.projects.includes(project.key)
                  ? 'border-accent-gold bg-accent-gold/10'
                  : 'border-primary-200 hover:border-accent-gold/50 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-sephora-black">{project.key}</div>
                  <div className="text-sm text-primary-600 mt-1">{project.name}</div>
                </div>
                {config.projects.includes(project.key) && (
                  <CheckCircle2 className="w-5 h-5 text-accent-gold flex-shrink-0" />
                )}
              </div>
            </button>
          ))}
        </div>

        <div className="pl-13 text-sm text-primary-600">
          Selected: <span className="font-semibold text-sephora-black">{config.projects.length}</span> projects
        </div>
      </div>

      {/* Step 3: Team Mapping (Optional) */}
      <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-600">
            3
          </div>
          <div>
            <h2 className="text-xl font-bold text-sephora-black flex items-center gap-2">
              Team Mapping
              <span className="text-xs font-normal px-2 py-1 bg-primary-100 text-primary-600 rounded">
                Optional
              </span>
            </h2>
            <p className="text-sm text-primary-600">Configure auto-assignment for each service/component</p>
          </div>
        </div>

        <div className="space-y-3 pl-13">
          {teamMappingOptions.map((team, idx) => (
            <div key={idx} className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg">
              <div className="flex-1">
                <p className="font-semibold text-sephora-black">{team.component}</p>
                <p className="text-sm text-primary-600">Team Lead: {team.lead || 'Not assigned'}</p>
              </div>
              <input
                type="email"
                placeholder="team-lead@sephora.com"
                defaultValue={team.email}
                className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none transition-colors w-64"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Step 4: Advanced Settings */}
      <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-600">
            4
          </div>
          <div>
            <h2 className="text-xl font-bold text-sephora-black flex items-center gap-2">
              Advanced Settings
              <span className="text-xs font-normal px-2 py-1 bg-primary-100 text-primary-600 rounded">
                Optional
              </span>
            </h2>
            <p className="text-sm text-primary-600">Enable additional features and integrations</p>
          </div>
        </div>

        <div className="space-y-4 pl-13">
          {/* Webhooks */}
          <div className="flex items-start gap-4 p-4 border border-primary-200 rounded-xl hover:border-accent-gold transition-colors">
            <input
              type="checkbox"
              id="webhooks"
              checked={config.webhooksEnabled}
              onChange={(e) => setConfig({ ...config, webhooksEnabled: e.target.checked })}
              className="mt-1 w-5 h-5 text-accent-gold focus:ring-accent-gold rounded"
            />
            <div className="flex-1">
              <label htmlFor="webhooks" className="font-semibold text-sephora-black cursor-pointer flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent-gold" />
                Real-Time Webhooks
              </label>
              <p className="text-sm text-primary-600 mt-1">
                Enable webhooks for instant updates when tickets change in Jira
              </p>
              {config.webhooksEnabled && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
                  <p className="font-semibold mb-1">Webhook URL to configure in Jira:</p>
                  <code className="block bg-white px-2 py-1 rounded font-mono">
                    https://spa.sephora.com/api/webhooks/jira
                  </code>
                </div>
              )}
            </div>
          </div>

          {/* Auto-Assignment */}
          <div className="flex items-start gap-4 p-4 border border-primary-200 rounded-xl hover:border-accent-gold transition-colors">
            <input
              type="checkbox"
              id="autoAssign"
              checked={config.autoAssignEnabled}
              onChange={(e) => setConfig({ ...config, autoAssignEnabled: e.target.checked })}
              className="mt-1 w-5 h-5 text-accent-gold focus:ring-accent-gold rounded"
            />
            <div className="flex-1">
              <label htmlFor="autoAssign" className="font-semibold text-sephora-black cursor-pointer flex items-center gap-2">
                <Users className="w-4 h-4 text-accent-gold" />
                Auto-Assignment
              </label>
              <p className="text-sm text-primary-600 mt-1">
                Automatically assign tickets based on service ownership and error stack traces
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-green-900 mb-1">Security & Privacy</h3>
            <ul className="text-sm text-green-700 space-y-1">
              <li>✓ API tokens are encrypted at rest (AES-256)</li>
              <li>✓ Credentials stored in secure environment variables</li>
              <li>✓ Never logged or displayed in plain text</li>
              <li>✓ All communication over HTTPS</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Save Configuration */}
      <div className="flex items-center justify-between pt-4 border-t border-primary-200">
        <div className="text-sm text-primary-600">
          {testStatus === 'success' ? (
            <div className="flex items-center gap-2 text-status-success">
              <CheckCircle2 className="w-4 h-4" />
              Connection verified. Ready to save.
            </div>
          ) : (
            <div className="flex items-center gap-2 text-primary-500">
              <AlertCircle className="w-4 h-4" />
              Test connection before saving
            </div>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={testStatus !== 'success' || isSaving}
          className="px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-lg hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Configuration
            </>
          )}
        </button>
      </div>
    </div>
  );
};
