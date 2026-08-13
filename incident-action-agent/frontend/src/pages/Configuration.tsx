import { useState } from 'react';
import { Save, TestTube, Loader2 } from 'lucide-react';
import { configApi } from '../services/api';
import { useAppStore } from '../store/appStore';

export const Configuration = () => {
  const { addToast } = useAppStore();
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    jira: {
      url: 'https://jira.sephora.com',
      username: 'saikarthik.mannava@sephora.com',
      api_token: '',
      project_key: 'PDE',
    },
    slack: {
      webhook_url: '',
      channel: '',
      bot_token: '',
    },
    sonarqube: {
      url: '',
      token: '',
    },
    claude: {
      api_key: '',
      model: 'claude-sonnet-4-5@20250929',
    },
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      await configApi.update(config);
      addToast({ type: 'success', message: 'Configuration saved successfully' });
    } catch (error: any) {
      addToast({ type: 'error', message: 'Failed to save configuration: ' + (error.message || 'Unknown error') });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (integration: string) => {
    if (integration === 'jira') {
      try {
        const response = await fetch('http://localhost:8000/api/integrations/jira/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            baseUrl: config.jira.url || 'https://jira.sephora.com',
            token: config.jira.api_token,
          }),
        });
        const data = await response.json();
        if (data.success) {
          alert(`Jira connected! User: ${data.user?.displayName}, Projects: ${data.projectCount}`);
        } else {
          alert('Jira connection failed: ' + (data.detail || 'Unknown error'));
        }
      } catch (error: any) {
        alert('Jira connection failed: ' + error.message);
      }
    } else {
      console.log('Testing integration:', integration);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-sephora-black mb-2">Configuration</h1>
        <p className="text-primary-600">
          Configure integrations and system settings
        </p>
      </div>

      <div className="space-y-6">
        {/* Jira Configuration */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-sephora-black">Jira Server</h2>
            <button
              onClick={() => handleTest('jira')}
              className="btn-secondary flex items-center space-x-2 text-sm"
            >
              <TestTube className="w-4 h-4" />
              <span>Test Connection</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Server URL
              </label>
              <input
                type="url"
                value={config.jira.url}
                onChange={(e) =>
                  setConfig({ ...config, jira: { ...config.jira, url: e.target.value } })
                }
                className="input-field"
                placeholder="https://jira.sephora.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={config.jira.username}
                onChange={(e) =>
                  setConfig({ ...config, jira: { ...config.jira, username: e.target.value } })
                }
                className="input-field"
                placeholder="your-username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                API Token
              </label>
              <input
                type="password"
                value={config.jira.api_token}
                onChange={(e) =>
                  setConfig({ ...config, jira: { ...config.jira, api_token: e.target.value } })
                }
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Project Key
              </label>
              <input
                type="text"
                value={config.jira.project_key}
                onChange={(e) =>
                  setConfig({ ...config, jira: { ...config.jira, project_key: e.target.value } })
                }
                className="input-field"
                placeholder="PDE"
              />
            </div>
          </div>
        </div>

        {/* Slack Configuration */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-sephora-black">Slack</h2>
            <button
              onClick={() => handleTest('slack')}
              className="btn-secondary flex items-center space-x-2 text-sm"
            >
              <TestTube className="w-4 h-4" />
              <span>Test Connection</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Webhook URL
              </label>
              <input
                type="url"
                value={config.slack.webhook_url}
                onChange={(e) =>
                  setConfig({ ...config, slack: { ...config.slack, webhook_url: e.target.value } })
                }
                className="input-field"
                placeholder="https://hooks.slack.com/services/..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Channel
              </label>
              <input
                type="text"
                value={config.slack.channel}
                onChange={(e) =>
                  setConfig({ ...config, slack: { ...config.slack, channel: e.target.value } })
                }
                className="input-field"
                placeholder="#incidents"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Bot Token (Optional)
              </label>
              <input
                type="password"
                value={config.slack.bot_token}
                onChange={(e) =>
                  setConfig({ ...config, slack: { ...config.slack, bot_token: e.target.value } })
                }
                className="input-field"
                placeholder="xoxb-..."
              />
            </div>
          </div>
        </div>

        {/* SonarQube Configuration */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-sephora-black">SonarQube</h2>
            <button
              onClick={() => handleTest('sonarqube')}
              className="btn-secondary flex items-center space-x-2 text-sm"
            >
              <TestTube className="w-4 h-4" />
              <span>Test Connection</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Server URL
              </label>
              <input
                type="url"
                value={config.sonarqube.url}
                onChange={(e) =>
                  setConfig({ ...config, sonarqube: { ...config.sonarqube, url: e.target.value } })
                }
                className="input-field"
                placeholder="https://sonarqube.company.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                API Token
              </label>
              <input
                type="password"
                value={config.sonarqube.token}
                onChange={(e) =>
                  setConfig({ ...config, sonarqube: { ...config.sonarqube, token: e.target.value } })
                }
                className="input-field"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        {/* Claude API Configuration */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-sephora-black mb-4">Claude API</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={config.claude.api_key}
                onChange={(e) =>
                  setConfig({ ...config, claude: { ...config.claude, api_key: e.target.value } })
                }
                className="input-field"
                placeholder="sk-ant-..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Model
              </label>
              <select
                value={config.claude.model}
                onChange={(e) =>
                  setConfig({ ...config, claude: { ...config.claude, model: e.target.value } })
                }
                className="input-field"
              >
                <option value="claude-sonnet-4-5@20250929">Claude Sonnet 4.5</option>
                <option value="claude-opus-4-5-20251101">Claude Opus 4.5</option>
                <option value="claude-haiku-4-5@20250710">Claude Haiku 4.5</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center space-x-2 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
