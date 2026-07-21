import { useParams } from 'react-router-dom';
import { useIncident } from '../hooks/useIncidents';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { CodeBlock } from '../components/common/CodeBlock';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Clock, User, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const IncidentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: incident, isLoading } = useIncident(id!);

  if (isLoading) {
    return (
      <div className="p-6">
        <LoadingSpinner className="py-24" />
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="p-6">
        <div className="card p-8 text-center">
          <p className="text-primary-600">Incident not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link to="/" className="p-2 hover:bg-primary-100 rounded-md transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <Badge variant="severity" value={incident.severity} />
            <Badge variant="status" value={incident.status} />
          </div>
          <h1 className="text-3xl font-bold text-sephora-black">{incident.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-3">Description</h2>
            <p className="text-primary-700">{incident.description}</p>
          </div>

          {/* AI Analysis */}
          {incident.analysis && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">AI Analysis</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-primary-600 mb-1">Summary</p>
                  <p className="text-primary-800">{incident.analysis.summary}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-600 mb-1">Likely Cause</p>
                  <p className="text-primary-800">{incident.analysis.likely_cause}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-600 mb-1">
                    Confidence Score
                  </p>
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 bg-primary-200 rounded-full h-2">
                      <div
                        className="bg-accent-gold h-2 rounded-full"
                        style={{ width: `${incident.analysis.confidence * 100}%` }}
                      />
                    </div>
                    <span className="font-bold text-primary-800">
                      {Math.round(incident.analysis.confidence * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Logs */}
          {incident.logs && incident.logs.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Recent Logs</h2>
              <CodeBlock
                code={incident.logs.map((log) => `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.message}`).join('\n')}
                language="log"
                maxHeight="300px"
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Metadata */}
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Details</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-primary-600">Created</p>
                <p className="font-medium text-primary-800">
                  {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                </p>
              </div>
              <div>
                <p className="text-primary-600">Service</p>
                <p className="font-medium text-primary-800">{incident.service}</p>
              </div>
              <div>
                <p className="text-primary-600">Owner</p>
                <p className="font-medium text-primary-800">{incident.owner}</p>
              </div>
            </div>
          </div>

          {/* Jira Ticket */}
          {incident.jira_ticket && (
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Jira Ticket</h3>
              <a
                href={incident.jira_ticket.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-accent-gold">
                    {incident.jira_ticket.key}
                  </span>
                  <ExternalLink className="w-4 h-4 text-primary-400" />
                </div>
                <p className="text-sm text-primary-700">{incident.jira_ticket.summary}</p>
              </a>
            </div>
          )}

          {/* Suggested Actions */}
          {incident.analysis && incident.analysis.recommended_actions.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Suggested Actions</h3>
              <div className="space-y-2">
                {incident.analysis.recommended_actions.map((action) => (
                  <div
                    key={action.id}
                    className="p-3 bg-primary-50 rounded-lg"
                  >
                    <p className="font-medium text-sm text-sephora-black mb-1">
                      {action.title}
                    </p>
                    <p className="text-xs text-primary-600">{action.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
