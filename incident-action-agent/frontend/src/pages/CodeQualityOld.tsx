import { useAllServicesQuality, useOverallQuality, useAlertQuality, useLogQuality } from '../hooks/useQuality';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { FileCode, AlertTriangle, FileText, TrendingUp, TrendingDown } from 'lucide-react';

export const CodeQuality = () => {
  const { data: overall, isLoading: overallLoading } = useOverallQuality();
  const { data: services, isLoading: servicesLoading } = useAllServicesQuality();
  const { data: alertQuality, isLoading: alertLoading } = useAlertQuality();
  const { data: logQuality, isLoading: logLoading } = useLogQuality();

  if (overallLoading) {
    return (
      <div className="p-6">
        <LoadingSpinner className="py-24" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-sephora-black mb-2">
          Code Quality & Monitoring
        </h1>
        <p className="text-primary-600">
          SonarQube metrics, alert quality, and logging health
        </p>
      </div>

      {/* Overall Metrics */}
      {overall && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <FileCode className="w-8 h-8 text-quality-good" />
              <Badge variant="quality" value={overall.codebase.overall_rating} />
            </div>
            <p className="text-2xl font-bold text-sephora-black mb-1">
              {overall.codebase.passing_quality_gate}/{overall.codebase.total_projects}
            </p>
            <p className="text-sm text-primary-600">Passing Quality Gate</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <AlertTriangle className="w-8 h-8 text-quality-fair" />
            </div>
            <p className="text-2xl font-bold text-sephora-black mb-1">
              {Math.round(overall.monitoring.avg_alert_accuracy)}%
            </p>
            <p className="text-sm text-primary-600">Alert Accuracy</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <FileText className="w-8 h-8 text-quality-good" />
            </div>
            <p className="text-2xl font-bold text-sephora-black mb-1">
              {Math.round(overall.logging.avg_structured_percentage)}%
            </p>
            <p className="text-sm text-primary-600">Structured Logs</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-8 h-8 rounded-full bg-status-error/10 flex items-center justify-center">
                <span className="text-lg font-bold text-status-error">
                  {overall.codebase.total_bugs}
                </span>
              </div>
            </div>
            <p className="text-2xl font-bold text-sephora-black mb-1">
              {overall.codebase.total_vulnerabilities}
            </p>
            <p className="text-sm text-primary-600">Vulnerabilities</p>
          </div>
        </div>
      )}

      {/* Services Quality */}
      {!servicesLoading && services && services.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-lg mb-4">Service Quality (SonarQube)</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-primary-50 border-b border-primary-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Service
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Quality Gate
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Coverage
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Bugs
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Vulnerabilities
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Code Smells
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Rating
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-200">
                {services.map((service) => (
                  <tr key={service.service_name} className="hover:bg-primary-50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-sephora-black">
                        {service.service_name}
                      </p>
                      <p className="text-xs text-primary-600">{service.repository}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="quality" value={service.metrics.quality_gate} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">
                          {Math.round(service.metrics.coverage)}%
                        </span>
                        {service.metrics.coverage >= 80 ? (
                          <TrendingUp className="w-4 h-4 text-quality-good" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-quality-poor" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-primary-700">
                      {service.metrics.bugs}
                    </td>
                    <td className="px-4 py-3 text-sm text-primary-700">
                      {service.metrics.vulnerabilities}
                    </td>
                    <td className="px-4 py-3 text-sm text-primary-700">
                      {service.metrics.code_smells}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="quality" value={service.metrics.maintainability_rating} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Alert Quality */}
      {!alertLoading && alertQuality && alertQuality.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-lg mb-4">Alert Quality</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-primary-50 border-b border-primary-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Alert Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Triggers
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Accuracy
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Avg Resolution
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                    Quality Score
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-200">
                {alertQuality.map((alert) => (
                  <tr key={alert.alert_name} className="hover:bg-primary-50">
                    <td className="px-4 py-3 text-sm font-medium text-sephora-black">
                      {alert.alert_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-primary-700">
                      {alert.total_triggers}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-sm font-medium ${
                          alert.accuracy >= 80
                            ? 'text-quality-good'
                            : alert.accuracy >= 60
                            ? 'text-quality-fair'
                            : 'text-quality-poor'
                        }`}
                      >
                        {Math.round(alert.accuracy)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-primary-700">
                      {Math.round(alert.avg_resolution_time)}m
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-primary-200 rounded-full h-2 max-w-[100px]">
                          <div
                            className={`h-2 rounded-full ${
                              alert.quality_score >= 80
                                ? 'bg-quality-good'
                                : alert.quality_score >= 60
                                ? 'bg-quality-fair'
                                : 'bg-quality-poor'
                            }`}
                            style={{ width: `${alert.quality_score}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">
                          {Math.round(alert.quality_score)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Quality */}
      {!logLoading && logQuality && logQuality.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-lg mb-4">Logging Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {logQuality.map((log) => (
              <div key={log.service} className="p-4 border border-primary-200 rounded-lg">
                <h4 className="font-medium text-sephora-black mb-3">{log.service}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-primary-600">Error Rate:</span>
                    <span
                      className={`font-medium ${
                        log.error_rate < 5 ? 'text-quality-good' : 'text-quality-poor'
                      }`}
                    >
                      {log.error_rate.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-primary-600">Structured:</span>
                    <span className="font-medium">{Math.round(log.structured_logs)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-primary-600">Quality Score:</span>
                    <span className="font-medium">
                      <Badge
                        variant="quality"
                        value={
                          log.quality_score >= 80
                            ? 'A'
                            : log.quality_score >= 60
                            ? 'B'
                            : log.quality_score >= 40
                            ? 'C'
                            : log.quality_score >= 20
                            ? 'D'
                            : 'E'
                        }
                      />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
