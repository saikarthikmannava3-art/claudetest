import { useIncidents } from '../../hooks/useIncidents';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { IncidentCard } from './IncidentCard';
import { AlertCircle } from 'lucide-react';

export const ActivityFeed = () => {
  const { data: incidents, isLoading, error } = useIncidents({ status: 'active', limit: 10 });

  if (isLoading) {
    return (
      <div className="card p-8">
        <LoadingSpinner className="py-12" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8">
        <div className="flex items-center justify-center space-x-2 text-status-error">
          <AlertCircle className="w-5 h-5" />
          <p>Failed to load incidents</p>
        </div>
      </div>
    );
  }

  if (!incidents || incidents.length === 0) {
    return (
      <div className="card p-8">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-status-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-status-success" />
          </div>
          <h3 className="text-lg font-semibold text-sephora-black mb-2">
            No Active Incidents
          </h3>
          <p className="text-primary-600">
            All systems operational. Great job!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-sephora-black">Active Incidents</h2>
        <span className="text-sm text-primary-600">
          {incidents.length} incident{incidents.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-4">
        {incidents.map((incident) => (
          <IncidentCard key={incident.id} incident={incident} />
        ))}
      </div>
    </div>
  );
};
