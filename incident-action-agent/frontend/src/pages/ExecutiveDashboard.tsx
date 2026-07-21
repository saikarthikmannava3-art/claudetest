import { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Zap,
  Target,
  Award,
  Download,
  Share2,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

interface MetricCard {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
  icon: any;
  color: string;
  prefix?: string;
  suffix?: string;
}

export const ExecutiveDashboard = () => {
  const [demoMode, setDemoMode] = useState(false);

  // Key Metrics
  const metrics: MetricCard[] = [
    {
      label: 'Incident Resolution Time',
      value: demoMode ? '42' : '38',
      change: -12.5,
      trend: 'down',
      icon: Clock,
      color: 'green-500',
      suffix: 'min',
    },
    {
      label: 'Cost Saved This Month',
      value: demoMode ? '78' : '142',
      change: 23.4,
      trend: 'up',
      icon: DollarSign,
      color: 'accent-gold',
      prefix: '$',
      suffix: 'K',
    },
    {
      label: 'Active Team Members',
      value: demoMode ? '156' : '247',
      change: 8.2,
      trend: 'up',
      icon: Users,
      color: 'blue-500',
    },
    {
      label: 'Success Rate',
      value: '98.2',
      change: 2.1,
      trend: 'up',
      icon: Target,
      color: 'status-success',
      suffix: '%',
    },
  ];

  // Workflow Performance
  const workflowPerformance = [
    {
      name: 'Promo Launches',
      total: demoMode ? 32 : 47,
      successful: demoMode ? 31 : 46,
      avgTime: '4.2 days',
      impact: '+$2.3M revenue',
      color: 'accent-gold',
    },
    {
      name: 'Bug Triage',
      total: demoMode ? 98 : 156,
      successful: demoMode ? 86 : 138,
      avgTime: '1.8 days',
      impact: '-45% customer complaints',
      color: 'red-500',
    },
    {
      name: 'Releases',
      total: demoMode ? 124 : 203,
      successful: demoMode ? 121 : 197,
      avgTime: '2.4 hours',
      impact: '99.7% uptime',
      color: 'green-500',
    },
    {
      name: 'Analytics Issues',
      total: demoMode ? 21 : 34,
      successful: demoMode ? 19 : 31,
      avgTime: '3.2 hours',
      impact: 'Data quality +15%',
      color: 'purple-500',
    },
  ];

  // Team Velocity
  const teamVelocity = [
    { month: 'Jul', incidents: 45, resolved: 42, preventive: 12 },
    { month: 'Aug', incidents: 38, resolved: 37, preventive: 18 },
    { month: 'Sep', incidents: 32, resolved: 32, preventive: 24 },
    { month: 'Oct', incidents: 28, resolved: 28, preventive: 31 },
    { month: 'Nov', incidents: 23, resolved: 23, preventive: 38 },
    { month: 'Dec', incidents: 19, resolved: 19, preventive: 42 },
  ];

  const maxValue = Math.max(...teamVelocity.map((m) => m.incidents + m.preventive));

  // Top Contributors
  const topContributors = [
    { name: demoMode ? 'Alex Smith' : 'Karthik Menon', role: 'Senior Engineer', resolved: 23, impact: 'High' },
    { name: demoMode ? 'Jordan Lee' : 'Sarah Chen', role: 'Platform Lead', resolved: 19, impact: 'High' },
    { name: demoMode ? 'Sam Wilson' : 'Mike Johnson', role: 'DevOps Engineer', resolved: 17, impact: 'Medium' },
    { name: demoMode ? 'Casey Brown' : 'Emily Davis', role: 'QA Lead', resolved: 14, impact: 'Medium' },
  ];

  // Recent Wins
  const recentWins = [
    {
      title: 'Black Friday Launch: Zero Incidents',
      description: 'Successfully handled 2.3M req/hr with no downtime',
      impact: '+$4.5M revenue',
      date: '2024-11-24',
    },
    {
      title: 'Bug Resolution Time Improved 40%',
      description: 'AI-powered triage reduced avg resolution from 3.2 to 1.8 days',
      impact: '+12 NPS points',
      date: '2024-11-20',
    },
    {
      title: 'Release Automation Deployed',
      description: 'Canary rollouts with auto-rollback across all services',
      impact: '99.7% uptime',
      date: '2024-11-15',
    },
  ];

  const calculateCostSaved = () => {
    const avgSalary = 120000; // $120K avg salary
    const hoursPerYear = 2080;
    const hourlyRate = avgSalary / hoursPerYear;
    const timeSavedMinutes = 12.5 * 60; // 12.5% improvement on 60 min avg
    const incidentsPerMonth = 150;
    const teamSize = 3; // avg team size per incident
    const monthlySavings = (timeSavedMinutes / 60) * hourlyRate * incidentsPerMonth * teamSize;
    return Math.round(monthlySavings / 1000); // in thousands
  };

  return (
    <div className="p-8 space-y-8 bg-gradient-to-br from-primary-50 to-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2 flex items-center gap-3">
            Executive Dashboard
            <span className="px-3 py-1 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black text-sm font-semibold rounded-full">
              Premium
            </span>
          </h1>
          <p className="text-primary-600">
            Real-time insights for leadership. Updated every 5 minutes.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Demo Mode Toggle */}
          <button
            onClick={() => setDemoMode(!demoMode)}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
              demoMode
                ? 'bg-accent-gold text-sephora-black'
                : 'bg-white border border-primary-200 text-primary-700 hover:border-accent-gold'
            }`}
          >
            {demoMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {demoMode ? 'Demo Mode ON' : 'Demo Mode'}
          </button>

          <button className="px-4 py-2 bg-white border border-primary-200 rounded-lg hover:border-accent-gold transition-colors flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-lg hover:shadow-lg transition-all flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="bg-accent-gold/10 border-2 border-accent-gold rounded-xl p-4 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-accent-gold mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-sephora-black mb-1">Demo Mode Active</h3>
            <p className="text-sm text-primary-700">
              All sensitive data has been sanitized. Names, numbers, and metrics are anonymized for presentation purposes.
            </p>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, idx) => {
          const Icon = metric.icon;
          const isPositive =
            (metric.trend === 'up' && metric.change > 0) || (metric.trend === 'down' && metric.change < 0);

          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-primary-200 shadow-sm hover:shadow-md transition-all p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 bg-${metric.color}/10 rounded-xl`}>
                  <Icon className={`w-6 h-6 text-${metric.color}`} strokeWidth={2} />
                </div>
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
                    isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span className="text-xs font-semibold">{Math.abs(metric.change)}%</span>
                </div>
              </div>

              <div>
                <p className="text-sm text-primary-600 mb-1">{metric.label}</p>
                <p className="text-3xl font-bold text-sephora-black">
                  {metric.prefix}
                  {metric.value}
                  {metric.suffix}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Workflow Performance */}
      <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-sephora-black">Workflow Performance</h2>
            <p className="text-sm text-primary-600">Success rates and business impact by workflow type</p>
          </div>
          <Award className="w-8 h-8 text-accent-gold" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workflowPerformance.map((workflow, idx) => {
            const successRate = ((workflow.successful / workflow.total) * 100).toFixed(1);
            return (
              <div
                key={idx}
                className="border border-primary-200 rounded-xl p-5 hover:border-accent-gold transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-sephora-black mb-1">{workflow.name}</h3>
                    <p className="text-sm text-primary-600">{workflow.avgTime} avg resolution</p>
                  </div>
                  <div className={`px-3 py-1 bg-${workflow.color}/10 rounded-lg`}>
                    <span className={`text-sm font-bold text-${workflow.color}`}>{successRate}%</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-primary-600 mb-2">
                      <span>
                        {workflow.successful} / {workflow.total} successful
                      </span>
                    </div>
                    <div className="h-2 bg-primary-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-${workflow.color} rounded-full transition-all`}
                        style={{ width: `${successRate}%` }}
                      />
                    </div>
                  </div>

                  {/* Impact */}
                  <div className="flex items-center gap-2 pt-2 border-t border-primary-100">
                    <Zap className="w-4 h-4 text-accent-gold" />
                    <span className="text-sm font-semibold text-sephora-black">{workflow.impact}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Velocity Chart */}
      <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-sephora-black">Team Velocity Trend</h2>
          <p className="text-sm text-primary-600">Incidents decreasing, preventive actions increasing</p>
        </div>

        <div className="space-y-4">
          {teamVelocity.map((month, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-sephora-black w-12">{month.month}</span>
                <div className="flex-1 flex items-center gap-2 px-4">
                  {/* Incidents Bar */}
                  <div
                    className="h-8 bg-red-100 border-2 border-red-300 rounded-lg flex items-center justify-end px-2 transition-all"
                    style={{ width: `${(month.incidents / maxValue) * 100}%` }}
                  >
                    <span className="text-xs font-bold text-red-700">{month.incidents}</span>
                  </div>
                  {/* Preventive Bar */}
                  <div
                    className="h-8 bg-green-100 border-2 border-green-300 rounded-lg flex items-center justify-end px-2 transition-all"
                    style={{ width: `${(month.preventive / maxValue) * 100}%` }}
                  >
                    <span className="text-xs font-bold text-green-700">{month.preventive}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-6 pt-4 border-t border-primary-200">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-100 border-2 border-red-300 rounded"></div>
            <span className="text-sm text-primary-700">Reactive Incidents</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-100 border-2 border-green-300 rounded"></div>
            <span className="text-sm text-primary-700">Preventive Actions</span>
          </div>
        </div>
      </div>

      {/* Top Contributors & Recent Wins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Contributors */}
        <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-4">
          <h2 className="text-xl font-bold text-sephora-black">Top Contributors</h2>
          <div className="space-y-3">
            {topContributors.map((contributor, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-3 bg-primary-50 rounded-xl hover:bg-accent-gold/10 transition-colors"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-accent-gold to-accent-light-gold rounded-full flex items-center justify-center font-bold text-sephora-black">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sephora-black">{contributor.name}</h3>
                  <p className="text-xs text-primary-600">{contributor.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-sephora-black">{contributor.resolved}</p>
                  <p className="text-xs text-primary-600">resolved</p>
                </div>
                <div
                  className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                    contributor.impact === 'High'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {contributor.impact}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Wins */}
        <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-4">
          <h2 className="text-xl font-bold text-sephora-black">Recent Wins</h2>
          <div className="space-y-4">
            {recentWins.map((win, idx) => (
              <div key={idx} className="border-l-4 border-accent-gold pl-4 py-2">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-sephora-black text-sm">{win.title}</h3>
                  <CheckCircle2 className="w-5 h-5 text-status-success flex-shrink-0" />
                </div>
                <p className="text-xs text-primary-600 mb-2">{win.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-accent-gold">{win.impact}</span>
                  <span className="text-xs text-primary-500">{new Date(win.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cost Impact Breakdown */}
      <div className="bg-gradient-to-br from-accent-gold/10 to-accent-light-gold/10 border-2 border-accent-gold rounded-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-4 bg-white rounded-xl">
            <DollarSign className="w-8 h-8 text-accent-gold" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-sephora-black mb-2">Cost Impact Calculator</h2>
            <p className="text-primary-700 mb-4">
              By reducing incident resolution time by 12.5%, SPA has saved approximately{' '}
              <span className="font-bold text-accent-gold">${calculateCostSaved()}K</span> this month in engineering
              time.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-primary-600 mb-1">Avg Salary</p>
                <p className="text-xl font-bold text-sephora-black">$120K</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-primary-600 mb-1">Time Saved/Incident</p>
                <p className="text-xl font-bold text-sephora-black">12.5 min</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-primary-600 mb-1">Monthly Incidents</p>
                <p className="text-xl font-bold text-sephora-black">~150</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
