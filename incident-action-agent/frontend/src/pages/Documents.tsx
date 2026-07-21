import { useState } from 'react';
import {
  FileText,
  BookOpen,
  GitBranch,
  Upload,
  RefreshCw,
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  Filter,
  Download,
  Zap,
  Target,
  Activity,
  BarChart3,
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

// Mock analytics data
const kpiData = {
  totalServices: { value: 24, change: 8.2, trend: 'up' },
  docCoverage: { value: 87.5, change: 5.3, trend: 'up' },
  syncSuccess: { value: 94.2, change: -2.1, trend: 'down' },
  avgLatency: { value: 1.8, change: -12.5, trend: 'up' },
  staleDocs: { value: 7, change: -22.0, trend: 'up' },
  needsAttention: { value: 4, change: 0, trend: 'stable' },
};

const syncPerformanceData = [
  { date: '05/03', success: 96, failed: 4, latency: 1.2 },
  { date: '06/03', success: 94, failed: 6, latency: 1.5 },
  { date: '07/03', success: 98, failed: 2, latency: 1.1 },
  { date: '08/03', success: 92, failed: 8, latency: 2.1 },
  { date: '09/03', success: 95, failed: 5, latency: 1.7 },
  { date: '10/03', success: 94, failed: 6, latency: 1.8 },
];

const branchDistribution = [
  { name: 'main', value: 24, color: '#10b981' },
  { name: 'qa', value: 18, color: '#3b82f6' },
  { name: 'preview', value: 15, color: '#f59e0b' },
  { name: 'dev', value: 12, color: '#8b5cf6' },
];

const serviceHealthData = [
  { status: 'Healthy', count: 18, color: '#10b981' },
  { status: 'Warning', count: 4, color: '#f59e0b' },
  { status: 'Failed', count: 2, color: '#ef4444' },
];

const servicesData = [
  {
    id: 'svc-1',
    name: 'API Gateway',
    branch: 'main',
    status: 'synced',
    completeness: 96,
    lastSynced: '12 minutes ago',
    updatedBy: 'Karthik',
    confluenceUrl: 'https://confluence.sephora.com/api-gateway',
    syncReliability: 98,
    risk: 'low',
    staleDays: 0,
  },
  {
    id: 'svc-2',
    name: 'Payment Service',
    branch: 'qa',
    status: 'synced',
    completeness: 92,
    lastSynced: '1 hour ago',
    updatedBy: 'Sarah Chen',
    confluenceUrl: 'https://confluence.sephora.com/payment-qa',
    syncReliability: 95,
    risk: 'low',
    staleDays: 0,
  },
  {
    id: 'svc-3',
    name: 'Inventory Service',
    branch: 'preview',
    status: 'outdated',
    completeness: 78,
    lastSynced: '8 days ago',
    updatedBy: 'Mike Johnson',
    confluenceUrl: 'https://confluence.sephora.com/inventory-preview',
    syncReliability: 87,
    risk: 'medium',
    staleDays: 8,
  },
  {
    id: 'svc-4',
    name: 'User Service',
    branch: 'dev',
    status: 'synced',
    completeness: 88,
    lastSynced: '3 hours ago',
    updatedBy: 'Karthik',
    confluenceUrl: 'https://confluence.sephora.com/user-dev',
    syncReliability: 92,
    risk: 'low',
    staleDays: 0,
  },
  {
    id: 'svc-5',
    name: 'Order Service',
    branch: 'main',
    status: 'failed',
    completeness: 65,
    lastSynced: '15 days ago',
    updatedBy: 'Alex Kim',
    confluenceUrl: 'https://confluence.sephora.com/order-main',
    syncReliability: 72,
    risk: 'high',
    staleDays: 15,
  },
  {
    id: 'svc-6',
    name: 'Notification Service',
    branch: 'qa',
    status: 'synced',
    completeness: 94,
    lastSynced: '45 minutes ago',
    updatedBy: 'Emily Rodriguez',
    confluenceUrl: 'https://confluence.sephora.com/notification-qa',
    syncReliability: 97,
    risk: 'low',
    staleDays: 0,
  },
  {
    id: 'svc-7',
    name: 'Analytics Service',
    branch: 'preview',
    status: 'outdated',
    completeness: 71,
    lastSynced: '10 days ago',
    updatedBy: 'David Park',
    confluenceUrl: 'https://confluence.sephora.com/analytics-preview',
    syncReliability: 81,
    risk: 'medium',
    staleDays: 10,
  },
  {
    id: 'svc-8',
    name: 'Search Service',
    branch: 'main',
    status: 'synced',
    completeness: 99,
    lastSynced: '5 minutes ago',
    updatedBy: 'Karthik',
    confluenceUrl: 'https://confluence.sephora.com/search-main',
    syncReliability: 99,
    risk: 'low',
    staleDays: 0,
  },
];

const recommendedActions = [
  {
    id: 'act-1',
    priority: 'high',
    title: 'Order Service sync failing',
    description: '15 days without successful sync',
    service: 'Order Service',
    action: 'Investigate and resync',
    impact: 'Critical documentation gap',
  },
  {
    id: 'act-2',
    priority: 'medium',
    title: '3 services with stale documentation',
    description: 'Inventory, Analytics services not synced in 7+ days',
    service: 'Multiple',
    action: 'Review and update',
    impact: 'Moderate risk of outdated info',
  },
  {
    id: 'act-3',
    priority: 'medium',
    title: 'Low completeness score detected',
    description: 'Order Service has 65% documentation coverage',
    service: 'Order Service',
    action: 'Add missing documentation',
    impact: 'Incomplete service documentation',
  },
  {
    id: 'act-4',
    priority: 'low',
    title: 'Sync reliability declining',
    description: '2 services below 90% reliability threshold',
    service: 'Inventory, Analytics',
    action: 'Monitor sync patterns',
    impact: 'Potential sync infrastructure issue',
  },
];

export const Documents = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [branchFilter, setBranchFilter] = useState<string[]>([]);

  // Filter services based on search and filters
  const filteredServices = servicesData.filter((service) => {
    const matchesSearch =
      searchQuery === '' ||
      service.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter.length === 0 || statusFilter.includes(service.status);
    const matchesBranch =
      branchFilter.length === 0 || branchFilter.includes(service.branch);
    return matchesSearch && matchesStatus && matchesBranch;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'synced':
        return <CheckCircle2 className="w-4 h-4 text-status-success" />;
      case 'outdated':
        return <AlertTriangle className="w-4 h-4 text-status-warning" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-status-error" />;
      default:
        return <Clock className="w-4 h-4 text-primary-400" />;
    }
  };

  const getRiskBadge = (risk: string) => {
    const styles = {
      low: 'bg-status-success/10 text-status-success',
      medium: 'bg-status-warning/10 text-status-warning',
      high: 'bg-status-error/10 text-status-error',
    };
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          styles[risk as keyof typeof styles]
        }`}
      >
        {risk.charAt(0).toUpperCase() + risk.slice(1)}
      </span>
    );
  };

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Page Header - Clean & Executive */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold text-sephora-black mb-3 tracking-tight">
            Documentation Intelligence
          </h1>
          <p className="text-base text-primary-600 max-w-2xl">
            Real-time analytics and health monitoring for service documentation,
            Confluence sync, and branch coverage across your ecosystem.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button className="px-4 py-2.5 bg-white border border-primary-300 text-primary-700 rounded-lg hover:border-accent-gold hover:bg-primary-50 transition-all flex items-center space-x-2 font-medium">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
          <button className="px-4 py-2.5 bg-accent-gold text-sephora-black rounded-lg hover:bg-accent-light-gold transition-all flex items-center space-x-2 font-semibold shadow-sm">
            <RefreshCw className="w-4 h-4" />
            <span>Sync All</span>
          </button>
        </div>
      </div>

      {/* Hero KPI Section - Von Restorff Effect for key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Services */}
        <div className="card p-5 hover:shadow-xl transition-all group">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-status-info/10 rounded-lg group-hover:bg-status-info/20 transition-colors">
              <Target className="w-5 h-5 text-status-info" />
            </div>
            <div className="flex items-center space-x-1 text-xs">
              {kpiData.totalServices.trend === 'up' ? (
                <TrendingUp className="w-3.5 h-3.5 text-status-success" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-status-error" />
              )}
              <span
                className={
                  kpiData.totalServices.trend === 'up'
                    ? 'text-status-success font-medium'
                    : 'text-status-error font-medium'
                }
              >
                {kpiData.totalServices.change > 0 ? '+' : ''}
                {kpiData.totalServices.change}%
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-sephora-black">
              {kpiData.totalServices.value}
            </p>
            <p className="text-sm text-primary-600 font-medium">
              Services Monitored
            </p>
          </div>
        </div>

        {/* Doc Coverage */}
        <div className="card p-5 hover:shadow-xl transition-all group">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-status-success/10 rounded-lg group-hover:bg-status-success/20 transition-colors">
              <CheckCircle2 className="w-5 h-5 text-status-success" />
            </div>
            <div className="flex items-center space-x-1 text-xs">
              <TrendingUp className="w-3.5 h-3.5 text-status-success" />
              <span className="text-status-success font-medium">
                +{kpiData.docCoverage.change}%
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-sephora-black">
              {kpiData.docCoverage.value}%
            </p>
            <p className="text-sm text-primary-600 font-medium">
              Documentation Coverage
            </p>
          </div>
        </div>

        {/* Sync Success */}
        <div className="card p-5 hover:shadow-xl transition-all group">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-accent-gold/10 rounded-lg group-hover:bg-accent-gold/20 transition-colors">
              <RefreshCw className="w-5 h-5 text-accent-gold" />
            </div>
            <div className="flex items-center space-x-1 text-xs">
              <TrendingDown className="w-3.5 h-3.5 text-status-error" />
              <span className="text-status-error font-medium">
                {kpiData.syncSuccess.change}%
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-sephora-black">
              {kpiData.syncSuccess.value}%
            </p>
            <p className="text-sm text-primary-600 font-medium">
              Sync Success Rate
            </p>
          </div>
        </div>

        {/* Avg Latency */}
        <div className="card p-5 hover:shadow-xl transition-all group">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-status-info/10 rounded-lg group-hover:bg-status-info/20 transition-colors">
              <Zap className="w-5 h-5 text-status-info" />
            </div>
            <div className="flex items-center space-x-1 text-xs">
              <TrendingUp className="w-3.5 h-3.5 text-status-success" />
              <span className="text-status-success font-medium">
                {kpiData.avgLatency.change}%
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-sephora-black">
              {kpiData.avgLatency.value}s
            </p>
            <p className="text-sm text-primary-600 font-medium">Avg Sync Time</p>
          </div>
        </div>

        {/* Stale Docs - Highlighted using Von Restorff effect */}
        <div className="card p-5 hover:shadow-xl transition-all group border-l-4 border-status-warning">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-status-warning/10 rounded-lg group-hover:bg-status-warning/20 transition-colors">
              <AlertTriangle className="w-5 h-5 text-status-warning" />
            </div>
            <div className="flex items-center space-x-1 text-xs">
              <TrendingUp className="w-3.5 h-3.5 text-status-success" />
              <span className="text-status-success font-medium">
                {kpiData.staleDocs.change}%
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-status-warning">
              {kpiData.staleDocs.value}
            </p>
            <p className="text-sm text-primary-600 font-medium">Stale Docs</p>
          </div>
        </div>

        {/* Needs Attention - Primary CTA (Fitts's Law) */}
        <div className="card p-5 hover:shadow-xl transition-all group border-l-4 border-status-error">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-status-error/10 rounded-lg group-hover:bg-status-error/20 transition-colors">
              <XCircle className="w-5 h-5 text-status-error" />
            </div>
            <div className="flex items-center space-x-1 text-xs">
              <Activity className="w-3.5 h-3.5 text-primary-400" />
              <span className="text-primary-600 font-medium">stable</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-status-error">
              {kpiData.needsAttention.value}
            </p>
            <p className="text-sm text-primary-600 font-medium">
              Need Attention
            </p>
          </div>
        </div>
      </div>

      {/* Health Overview Section - Gestalt Principles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sync Performance Trend */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-sephora-black">
                Sync Performance Over Time
              </h3>
              <p className="text-sm text-primary-600 mt-1">
                Success rate and latency trends (last 7 days)
              </p>
            </div>
            <BarChart3 className="w-5 h-5 text-accent-gold" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={syncPerformanceData}>
              <defs>
                <linearGradient id="successGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                stroke="#888"
                style={{ fontSize: '12px' }}
              />
              <YAxis stroke="#888" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="success"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#successGradient)"
              />
              <Line
                type="monotone"
                dataKey="failed"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Branch Distribution */}
        <div className="card p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-sephora-black">
              Branch Coverage
            </h3>
            <p className="text-sm text-primary-600 mt-1">
              Documentation by environment
            </p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={branchDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {branchDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {branchDistribution.map((branch) => (
              <div key={branch.name} className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: branch.color }}
                />
                <span className="text-sm text-primary-700 font-medium">
                  {branch.name}
                </span>
                <span className="text-sm text-primary-500">{branch.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Service Health Distribution */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-sephora-black">
              Service Health Distribution
            </h3>
            <p className="text-sm text-primary-600 mt-1">
              Current status across all monitored services
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {serviceHealthData.map((item) => (
            <div
              key={item.status}
              className="p-5 rounded-xl border-2 hover:shadow-lg transition-all"
              style={{ borderColor: item.color + '30' }}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: item.color + '15' }}
                >
                  {item.status === 'Healthy' && (
                    <CheckCircle2 className="w-6 h-6" style={{ color: item.color }} />
                  )}
                  {item.status === 'Warning' && (
                    <AlertTriangle className="w-6 h-6" style={{ color: item.color }} />
                  )}
                  {item.status === 'Failed' && (
                    <XCircle className="w-6 h-6" style={{ color: item.color }} />
                  )}
                </div>
                <p className="text-3xl font-bold" style={{ color: item.color }}>
                  {item.count}
                </p>
              </div>
              <p className="text-sm font-medium text-primary-700">{item.status}</p>
              <p className="text-xs text-primary-500 mt-1">
                {((item.count / 24) * 100).toFixed(0)}% of services
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Search and Filters - Hick's Law (reduce decision overload) */}
      <div className="card p-5">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-primary-50 border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-gold focus:border-transparent transition-all"
            />
          </div>
          <button className="px-4 py-3 bg-white border border-primary-300 text-primary-700 rounded-lg hover:border-accent-gold hover:bg-primary-50 transition-all flex items-center space-x-2">
            <Filter className="w-4 h-4" />
            <span className="font-medium">Filters</span>
          </button>
        </div>
      </div>

      {/* Smart Services Table - Progressive Disclosure */}
      <div className="card overflow-hidden">
        <div className="p-6 border-b border-primary-200">
          <h3 className="text-lg font-semibold text-sephora-black">
            Service Documentation Status
          </h3>
          <p className="text-sm text-primary-600 mt-1">
            Detailed view of all {filteredServices.length} monitored services
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-primary-50 border-b border-primary-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Branch
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Completeness
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Last Synced
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Reliability
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Risk
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-primary-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-100">
              {filteredServices.map((service) => (
                <tr
                  key={service.id}
                  className="hover:bg-primary-50/50 transition-colors group"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-accent-gold/10 rounded-lg group-hover:bg-accent-gold/20 transition-colors">
                        <FileText className="w-4 h-4 text-accent-gold" />
                      </div>
                      <div>
                        <p className="font-semibold text-sephora-black">
                          {service.name}
                        </p>
                        <p className="text-xs text-primary-500">
                          by {service.updatedBy}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <GitBranch className="w-4 h-4 text-primary-400" />
                      <span className="text-sm font-medium text-primary-700">
                        {service.branch}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(service.status)}
                      <span
                        className={`text-sm font-medium ${
                          service.status === 'synced'
                            ? 'text-status-success'
                            : service.status === 'outdated'
                            ? 'text-status-warning'
                            : 'text-status-error'
                        }`}
                      >
                        {service.status.charAt(0).toUpperCase() +
                          service.status.slice(1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 bg-primary-100 rounded-full h-2 w-24">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            service.completeness >= 90
                              ? 'bg-status-success'
                              : service.completeness >= 75
                              ? 'bg-status-warning'
                              : 'bg-status-error'
                          }`}
                          style={{ width: `${service.completeness}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-primary-700">
                        {service.completeness}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-primary-400" />
                      <span className="text-sm text-primary-600">
                        {service.lastSynced}
                      </span>
                    </div>
                    {service.staleDays > 0 && (
                      <p className="text-xs text-status-warning mt-1">
                        {service.staleDays} days stale
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-primary-700">
                      {service.syncReliability}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRiskBadge(service.risk)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <a
                        href={service.confluenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
                        title="View in Confluence"
                      >
                        <ExternalLink className="w-4 h-4 text-primary-600" />
                      </a>
                      <button
                        className="p-2 hover:bg-accent-gold/10 rounded-lg transition-colors"
                        title="Sync now"
                      >
                        <RefreshCw className="w-4 h-4 text-accent-gold" />
                      </button>
                      <button
                        className="p-2 hover:bg-status-info/10 rounded-lg transition-colors"
                        title="Update documentation"
                      >
                        <Upload className="w-4 h-4 text-status-info" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommended Actions - Peak-End Rule */}
      <div className="card p-6 border-l-4 border-accent-gold">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-accent-gold/10 rounded-lg">
            <Zap className="w-6 h-6 text-accent-gold" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-sephora-black">
              Recommended Actions
            </h3>
            <p className="text-sm text-primary-600 mt-1">
              AI-assisted operations summary • Prioritized by impact
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {recommendedActions.map((action) => (
            <div
              key={action.id}
              className={`p-5 rounded-xl border-2 hover:shadow-lg transition-all ${
                action.priority === 'high'
                  ? 'border-status-error/30 bg-status-error/5'
                  : action.priority === 'medium'
                  ? 'border-status-warning/30 bg-status-warning/5'
                  : 'border-primary-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                        action.priority === 'high'
                          ? 'bg-status-error text-white'
                          : action.priority === 'medium'
                          ? 'bg-status-warning text-white'
                          : 'bg-primary-200 text-primary-700'
                      }`}
                    >
                      {action.priority}
                    </span>
                    <h4 className="font-semibold text-sephora-black">
                      {action.title}
                    </h4>
                  </div>
                  <p className="text-sm text-primary-600 mb-3">
                    {action.description}
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-primary-500">Service</span>
                      <p className="font-medium text-primary-800 mt-1">
                        {action.service}
                      </p>
                    </div>
                    <div>
                      <span className="text-primary-500">Action</span>
                      <p className="font-medium text-primary-800 mt-1">
                        {action.action}
                      </p>
                    </div>
                    <div>
                      <span className="text-primary-500">Impact</span>
                      <p className="font-medium text-primary-800 mt-1">
                        {action.impact}
                      </p>
                    </div>
                  </div>
                </div>
                <button className="ml-4 px-4 py-2 bg-accent-gold text-sephora-black rounded-lg hover:bg-accent-light-gold transition-all font-semibold text-sm whitespace-nowrap">
                  Take Action
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
