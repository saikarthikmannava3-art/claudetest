import { TrendingUp, TrendingDown, Activity, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { useIncidentMetrics } from '../../hooks/useIncidents';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const MetricsPanel = () => {
  const { data: metrics, isLoading } = useIncidentMetrics();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-6">
            <LoadingSpinner />
          </div>
        ))}
      </div>
    );
  }

  if (!metrics) return null;

  const metricCards = [
    {
      title: 'Active Incidents',
      value: metrics.active_incidents,
      icon: AlertTriangle,
      color: 'text-status-error',
      bgColor: 'bg-status-error/10',
      trend: null,
    },
    {
      title: 'Incidents Today',
      value: metrics.incidents_today,
      icon: Activity,
      color: 'text-status-warning',
      bgColor: 'bg-status-warning/10',
      trend: metrics.incidents_today > metrics.incidents_this_week / 7 ? 'up' : 'down',
    },
    {
      title: 'Avg MTTR',
      value: `${Math.round(metrics.avg_mttr)}m`,
      icon: Clock,
      color: 'text-status-info',
      bgColor: 'bg-status-info/10',
      trend: 'down', // Lower is better
    },
    {
      title: 'Resolution Rate',
      value: `${Math.round(metrics.resolution_rate)}%`,
      icon: CheckCircle,
      color: 'text-status-success',
      bgColor: 'bg-status-success/10',
      trend: 'up',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metricCards.map((metric, index) => {
        const Icon = metric.icon;
        return (
          <div key={index} className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${metric.bgColor}`}>
                <Icon className={`w-6 h-6 ${metric.color}`} />
              </div>
              {metric.trend && (
                <div
                  className={`flex items-center space-x-1 text-xs font-medium ${
                    metric.trend === 'up' ? 'text-status-success' : 'text-status-error'
                  }`}
                >
                  {metric.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                </div>
              )}
            </div>
            <div>
              <p className="text-3xl font-bold text-sephora-black mb-1">{metric.value}</p>
              <p className="text-sm text-primary-600">{metric.title}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
