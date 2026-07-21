import { useNavigate } from 'react-router-dom';
import { Clock, ExternalLink, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Incident } from '../../types/incident';
import { Badge } from '../common/Badge';

interface IncidentCardProps {
  incident: Incident;
}

export const IncidentCard = ({ incident }: IncidentCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/incident/${incident.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="card p-5 cursor-pointer hover:shadow-lg transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <Badge variant="severity" value={incident.severity} />
            <Badge variant="status" value={incident.status} />
          </div>
          <h3 className="text-lg font-semibold text-sephora-black mb-1">
            {incident.title}
          </h3>
          <p className="text-sm text-primary-600 line-clamp-2">
            {incident.description}
          </p>
        </div>
        <ExternalLink className="w-4 h-4 text-primary-400 flex-shrink-0 ml-2" />
      </div>

      <div className="flex items-center justify-between text-xs text-primary-600 pt-3 border-t border-primary-200">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}</span>
          </div>
          <div className="flex items-center space-x-1">
            <User className="w-3.5 h-3.5" />
            <span>{incident.owner}</span>
          </div>
        </div>

        {incident.analysis && (
          <div className="flex items-center space-x-1">
            <span className="font-medium">AI Confidence:</span>
            <span className={`font-bold ${
              incident.analysis.confidence > 0.8
                ? 'text-status-success'
                : incident.analysis.confidence > 0.5
                ? 'text-status-warning'
                : 'text-status-error'
            }`}>
              {Math.round(incident.analysis.confidence * 100)}%
            </span>
          </div>
        )}
      </div>

      {incident.jira_ticket && (
        <div className="mt-3 pt-3 border-t border-primary-200">
          <a
            href={incident.jira_ticket.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-accent-gold hover:text-accent-light-gold font-medium inline-flex items-center space-x-1"
          >
            <span>{incident.jira_ticket.key}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </div>
  );
};
