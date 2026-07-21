import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCreateIncident } from '../hooks/useIncidents';
import type { IncidentSeverity } from '../types/incident';

export const TriggerIncident = () => {
  const navigate = useNavigate();
  const createIncident = useCreateIncident();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium' as IncidentSeverity,
    service: '',
    owner: '',
    alert_json: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const alertData = formData.alert_json
        ? JSON.parse(formData.alert_json)
        : {};

      const result = await createIncident.mutateAsync({
        title: formData.title,
        description: formData.description,
        severity: formData.severity,
        service: formData.service,
        owner: formData.owner,
        alert: {
          id: Math.random().toString(36),
          source: 'manual',
          title: formData.title,
          description: formData.description,
          severity: formData.severity,
          timestamp: new Date().toISOString(),
          tags: [],
          metadata: alertData,
        },
      });

      navigate(`/incident/${result.id}`);
    } catch (error) {
      console.error('Failed to create incident:', error);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-4 mb-6">
        <Link to="/" className="p-2 hover:bg-primary-100 rounded-md transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-sephora-black">
            Trigger Manual Incident
          </h1>
          <p className="text-primary-600 mt-1">
            Create an incident manually to trigger the AI agent workflow
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="input-field"
            placeholder="e.g., API Gateway returning 503 errors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Description *
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input-field min-h-[120px] resize-y"
            placeholder="Describe the incident in detail..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              Severity *
            </label>
            <select
              required
              value={formData.severity}
              onChange={(e) =>
                setFormData({ ...formData, severity: e.target.value as IncidentSeverity })
              }
              className="input-field"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              Service *
            </label>
            <input
              type="text"
              required
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
              className="input-field"
              placeholder="e.g., api-gateway"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Owner *
          </label>
          <input
            type="text"
            required
            value={formData.owner}
            onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
            className="input-field"
            placeholder="e.g., backend-team"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Alert JSON (Optional)
          </label>
          <textarea
            value={formData.alert_json}
            onChange={(e) => setFormData({ ...formData, alert_json: e.target.value })}
            className="input-field min-h-[200px] resize-y font-mono text-xs"
            placeholder='{"metric": "error_rate", "threshold": 0.05, "value": 0.12}'
          />
          <p className="text-xs text-primary-600 mt-2">
            Paste alert JSON payload for additional context
          </p>
        </div>

        <div className="flex items-center justify-end space-x-4 pt-4">
          <Link to="/" className="btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createIncident.isPending}
            className="btn-primary flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>{createIncident.isPending ? 'Creating...' : 'Create Incident'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
