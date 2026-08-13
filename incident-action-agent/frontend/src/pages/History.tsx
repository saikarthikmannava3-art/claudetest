import { useState } from 'react';
import { useIncidents, useIncidentMetrics } from '../hooks/useIncidents';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Search, Filter, CheckSquare, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export const History = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedSeverities, setSelectedSeverities] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const { data: incidents, isLoading } = useIncidents({ limit: 100 });
  const { data: metrics } = useIncidentMetrics();

  const services = Array.from(new Set(incidents?.map((i) => i.service) || []));
  const severities = ['critical', 'high', 'medium', 'low'];
  const statuses = ['active', 'investigating', 'mitigating', 'resolved', 'closed'];
  const branchTypes = ['correction', 'maintaining', 'release'];

  const getBranchType = (branch?: string): string | null => {
    if (!branch) return null;
    const lowerBranch = branch.toLowerCase();
    if (lowerBranch.includes('hotfix') || lowerBranch.includes('bugfix') || lowerBranch.includes('fix')) {
      return 'correction';
    }
    if (lowerBranch.includes('develop') || lowerBranch.includes('main') || lowerBranch.includes('master')) {
      return 'maintaining';
    }
    if (lowerBranch.includes('release')) {
      return 'release';
    }
    // Default: feature branches are considered maintaining
    return 'maintaining';
  };

  const toggleFilter = (value: string, list: string[], setList: (val: string[]) => void) => {
    if (list.includes(value)) {
      setList(list.filter((v) => v !== value));
    } else {
      setList([...list, value]);
    }
  };

  const exportCSV = () => {
    if (!filteredIncidents?.length) return;
    const headers = ['Title', 'Service', 'Branch', 'Severity', 'Status', 'Created At'];
    const rows = filteredIncidents.map((inc) => [
      `"${inc.title.replace(/"/g, '""')}"`,
      inc.service,
      inc.branch || 'N/A',
      inc.severity,
      inc.status,
      new Date(inc.created_at).toISOString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `incidents-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <LoadingSpinner className="py-24" />
      </div>
    );
  }

  const filteredIncidents = incidents?.filter((incident) => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesService = selectedServices.length === 0 || selectedServices.includes(incident.service);
    const matchesSeverity = selectedSeverities.length === 0 || selectedSeverities.includes(incident.severity);
    const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(incident.status);
    const branchType = getBranchType(incident.branch);
    const matchesBranch = selectedBranches.length === 0 || (branchType && selectedBranches.includes(branchType));
    return matchesSearch && matchesService && matchesSeverity && matchesStatus && matchesBranch;
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-sephora-black mb-2">
          History & Analytics
        </h1>
        <p className="text-primary-600">
          Incident trends, metrics, and historical data
        </p>
      </div>

      {/* Filters Section */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-accent-gold" />
            <h3 className="font-semibold text-sephora-black">Filter Incidents</h3>
            <span className="text-sm text-primary-600">
              ({filteredIncidents?.length || 0} of {incidents?.length || 0} incidents)
            </span>
          </div>
          {(selectedServices.length > 0 || selectedSeverities.length > 0 || selectedStatuses.length > 0 || selectedBranches.length > 0) && (
            <button
              onClick={() => {
                setSelectedServices([]);
                setSelectedSeverities([]);
                setSelectedStatuses([]);
                setSelectedBranches([]);
              }}
              className="text-sm text-accent-gold hover:text-sephora-black transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Service Filters */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Services
          </label>
          <div className="flex flex-wrap gap-2">
            {services.map((service) => (
              <button
                key={service}
                onClick={() => toggleFilter(service, selectedServices, setSelectedServices)}
                className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                  selectedServices.includes(service)
                    ? 'bg-accent-gold text-sephora-black border-accent-gold font-medium'
                    : 'bg-white text-primary-700 border-primary-300 hover:border-accent-gold'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <CheckSquare className={`w-4 h-4 ${selectedServices.includes(service) ? 'opacity-100' : 'opacity-0'}`} />
                  <span>{service}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Severity Filters */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Severities
          </label>
          <div className="flex flex-wrap gap-2">
            {severities.map((severity) => (
              <button
                key={severity}
                onClick={() => toggleFilter(severity, selectedSeverities, setSelectedSeverities)}
                className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                  selectedSeverities.includes(severity)
                    ? 'bg-accent-gold text-sephora-black border-accent-gold font-medium'
                    : 'bg-white text-primary-700 border-primary-300 hover:border-accent-gold'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <CheckSquare className={`w-4 h-4 ${selectedSeverities.includes(severity) ? 'opacity-100' : 'opacity-0'}`} />
                  <span className="capitalize">{severity}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Status Filters */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Statuses
          </label>
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => toggleFilter(status, selectedStatuses, setSelectedStatuses)}
                className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                  selectedStatuses.includes(status)
                    ? 'bg-accent-gold text-sephora-black border-accent-gold font-medium'
                    : 'bg-white text-primary-700 border-primary-300 hover:border-accent-gold'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <CheckSquare className={`w-4 h-4 ${selectedStatuses.includes(status) ? 'opacity-100' : 'opacity-0'}`} />
                  <span className="capitalize">{status}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Branch Type Filters */}
        <div>
          <label className="block text-sm font-medium text-primary-700 mb-2">
            Branch Types
          </label>
          <div className="flex flex-wrap gap-2">
            {branchTypes.map((branchType) => (
              <button
                key={branchType}
                onClick={() => toggleFilter(branchType, selectedBranches, setSelectedBranches)}
                className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                  selectedBranches.includes(branchType)
                    ? 'bg-accent-gold text-sephora-black border-accent-gold font-medium'
                    : 'bg-white text-primary-700 border-primary-300 hover:border-accent-gold'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <CheckSquare className={`w-4 h-4 ${selectedBranches.includes(branchType) ? 'opacity-100' : 'opacity-0'}`} />
                  <span className="capitalize">{branchType === 'maintaining' ? 'Maintaining Branch' : branchType === 'correction' ? 'Branch Correction' : 'Release Branch'}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      {metrics && metrics.trend_data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Incidents Over Time</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metrics.trend_data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#C9A962"
                  strokeWidth={2}
                  dot={{ fill: '#C9A962' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">MTTR Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metrics.trend_data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avg_mttr"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Severity Distribution */}
      {metrics && (
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Incidents by Severity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={Object.entries(metrics.by_severity).map(([severity, count]) => ({
                severity,
                count,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis dataKey="severity" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#C9A962" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Incident Table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">All Incidents</h3>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search incidents..."
                className="pl-10 pr-4 py-2 border border-primary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold"
              />
            </div>
            <button className="p-2 border border-primary-300 rounded-md hover:bg-primary-50">
              <Filter className="w-4 h-4" />
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center space-x-1 px-3 py-2 bg-accent-gold text-sephora-black text-sm font-medium rounded-md hover:bg-accent-light-gold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-primary-50 border-b border-primary-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                  Title
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                  Service
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                  Branch
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                  Severity
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-200">
              {filteredIncidents?.map((incident) => (
                <tr key={incident.id} className="hover:bg-primary-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      to={`/incident/${incident.id}`}
                      className="text-sm font-medium text-sephora-black hover:text-accent-gold"
                    >
                      {incident.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-primary-700">
                    {incident.service}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                      {incident.branch || 'N/A'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="severity" value={incident.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="status" value={incident.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-primary-600">
                    {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
