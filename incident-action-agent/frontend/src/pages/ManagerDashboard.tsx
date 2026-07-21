import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Calendar,
  MessageSquare,
  Target,
  BarChart3,
  Download,
  Plus,
  Filter,
  Star,
  Award,
  Zap,
  GitPullRequest,
  Bug,
  Code,
  Coffee,
  RefreshCw,
  Loader,
  ExternalLink,
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  metrics: {
    tasksCompleted: number;
    codeReviews: number;
    incidentsResolved: number;
    avgResponseTime: string; // hours
    nextOneOnOne: string | null;
  };
  status: 'available' | 'busy' | 'ooo';
  currentSprint: {
    committed: number;
    completed: number;
    inProgress: number;
  };
}

interface TeamMetric {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  icon: any;
  color: string;
}

export const ManagerDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'sprint' | 'month'>('sprint');
  const [viewMode, setViewMode] = useState<'overview' | 'individual'>('overview');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [rawMetrics, setRawMetrics] = useState<any>(null);

  // Fetch real team data from Jira
  const fetchTeamData = async () => {
    setSyncing(true);
    setError(null);

    try {
      const response = await axios.get('http://localhost:8000/api/team/team');

      if (response.data.success) {
        setTeamMembers(response.data.teamMembers);
        setRawMetrics(response.data.teamMetrics);
        setSyncedAt(response.data.syncedAt);
      }
    } catch (err: any) {
      console.error('Team data fetch error:', err);
      setError(err.response?.data?.detail || 'Failed to sync with Jira. Is the backend running?');
      // Keep showing demo data on error
      loadDemoData();
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  // Load demo data as fallback
  const loadDemoData = () => {
    setTeamMembers([
    {
      id: '1',
      name: 'Sarah Chen',
      role: 'Senior Engineer',
      avatar: 'SC',
      metrics: {
        tasksCompleted: 12,
        codeReviews: 8,
        incidentsResolved: 3,
        avgResponseTime: '2.3',
        nextOneOnOne: '2026-03-15',
      },
      status: 'available',
      currentSprint: { committed: 15, completed: 12, inProgress: 3 },
    },
    {
      id: '2',
      name: 'Michael Rodriguez',
      role: 'Engineer II',
      avatar: 'MR',
      metrics: {
        tasksCompleted: 10,
        codeReviews: 5,
        incidentsResolved: 2,
        avgResponseTime: '3.1',
        nextOneOnOne: '2026-03-18',
      },
      status: 'busy',
      currentSprint: { committed: 13, completed: 10, inProgress: 2 },
    },
    {
      id: '3',
      name: 'Jessica Park',
      role: 'Engineer I',
      avatar: 'JP',
      metrics: {
        tasksCompleted: 8,
        codeReviews: 3,
        incidentsResolved: 1,
        avgResponseTime: '4.2',
        nextOneOnOne: null,
      },
      status: 'available',
      currentSprint: { committed: 10, completed: 8, inProgress: 2 },
    },
    {
      id: '4',
      name: 'David Kim',
      role: 'Senior Engineer',
      avatar: 'DK',
      metrics: {
        tasksCompleted: 14,
        codeReviews: 10,
        incidentsResolved: 4,
        avgResponseTime: '1.8',
        nextOneOnOne: '2026-03-12',
      },
      status: 'available',
      currentSprint: { committed: 16, completed: 14, inProgress: 2 },
    },
    ]);
  };

  // Fetch on mount
  useEffect(() => {
    fetchTeamData();
  }, []);

  // Calculate team metrics from real or demo data
  const teamMetrics: TeamMetric[] = rawMetrics ? [
    {
      label: 'Sprint Velocity',
      value: String(rawMetrics.sprintVelocity),
      change: 8.3,
      trend: 'up',
      icon: TrendingUp,
      color: 'green',
    },
    {
      label: 'Avg Response Time',
      value: `${rawMetrics.avgResponseTime}h`,
      change: -15.2,
      trend: 'down',
      icon: Clock,
      color: 'blue',
    },
    {
      label: 'Team Capacity',
      value: `${rawMetrics.teamCapacity}%`,
      change: 3.5,
      trend: 'up',
      icon: Users,
      color: 'purple',
    },
    {
      label: 'Code Review Time',
      value: `${rawMetrics.codeReviewTime}h`,
      change: -22.1,
      trend: 'down',
      icon: GitPullRequest,
      color: 'orange',
    },
  ] : [
    {
      label: 'Sprint Velocity',
      value: '52',
      change: 8.3,
      trend: 'up',
      icon: TrendingUp,
      color: 'green',
    },
    {
      label: 'Avg Response Time',
      value: '2.8h',
      change: -15.2,
      trend: 'down',
      icon: Clock,
      color: 'blue',
    },
    {
      label: 'Team Capacity',
      value: '87%',
      change: 3.5,
      trend: 'up',
      icon: Users,
      color: 'purple',
    },
    {
      label: 'Code Review Time',
      value: '4.2h',
      change: -22.1,
      trend: 'down',
      icon: GitPullRequest,
      color: 'orange',
    },
  ];

  const upcomingOneOnOnes = teamMembers
    .filter((m) => m.metrics.nextOneOnOne)
    .sort((a, b) => {
      const dateA = new Date(a.metrics.nextOneOnOne!);
      const dateB = new Date(b.metrics.nextOneOnOne!);
      return dateA.getTime() - dateB.getTime();
    });

  const needsOneOnOne = teamMembers.filter((m) => !m.metrics.nextOneOnOne);

  // Loading state
  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-accent-gold mx-auto mb-4" />
          <p className="text-lg font-semibold text-sephora-black">Syncing with Jira...</p>
          <p className="text-sm text-primary-600">Fetching team data from SEP, MOBILE, WEB, ANALYTICS, ML, QA</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-sephora-black mb-2">Team Lead Dashboard</h1>
            {syncedAt && (
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                Live from Jira
              </span>
            )}
          </div>
          <p className="text-primary-600">
            {syncedAt
              ? `Last synced: ${new Date(syncedAt).toLocaleString()}`
              : 'Manage your team, track performance, and stay on top of 1-on-1s'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sync Button */}
          <button
            onClick={fetchTeamData}
            disabled={syncing}
            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
          {/* Period Selector */}
          <div className="flex bg-white border border-primary-200 rounded-lg overflow-hidden">
            {(['week', 'sprint', 'month'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                  selectedPeriod === period
                    ? 'bg-accent-gold text-sephora-black'
                    : 'text-primary-600 hover:bg-primary-50'
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <button className="px-4 py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 mb-1">Jira Sync Error</h3>
              <p className="text-sm text-red-700 mb-3">{error}</p>
              <p className="text-xs text-red-600">Showing demo data. Fix the error and click "Sync Now".</p>
            </div>
            <a
              href="http://localhost:5173/jira/config"
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium flex items-center gap-2"
            >
              Configure Jira
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Quick Actions Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-lg">
              <Coffee className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-sephora-black mb-1">
                {needsOneOnOne.length} team member{needsOneOnOne.length !== 1 ? 's' : ''} need{needsOneOnOne.length === 1 ? 's' : ''} a 1-on-1 scheduled
              </h3>
              <p className="text-sm text-primary-600">
                {needsOneOnOne.map((m) => m.name).join(', ')}
              </p>
            </div>
          </div>
          <button className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Schedule 1-on-1s
          </button>
        </div>
      </div>

      {/* Team Metrics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {teamMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="bg-white border border-primary-200 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 bg-${metric.color}-100 rounded-lg`}>
                  <Icon className={`w-6 h-6 text-${metric.color}-600`} />
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-semibold ${
                    metric.trend === 'up'
                      ? 'text-green-600'
                      : metric.trend === 'down'
                      ? 'text-red-600'
                      : 'text-primary-500'
                  }`}
                >
                  {metric.change > 0 ? '+' : ''}
                  {metric.change}%
                  {metric.trend === 'up' && <TrendingUp className="w-4 h-4" />}
                </div>
              </div>
              <p className="text-sm text-primary-600 mb-1">{metric.label}</p>
              <p className="text-3xl font-bold text-sephora-black">{metric.value}</p>
            </div>
          );
        })}
      </div>

      {/* View Mode Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setViewMode('overview')}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            viewMode === 'overview'
              ? 'bg-sephora-black text-white'
              : 'bg-white text-primary-700 border border-primary-200 hover:bg-primary-50'
          }`}
        >
          <BarChart3 className="w-4 h-4 inline mr-2" />
          Team Overview
        </button>
        <button
          onClick={() => setViewMode('individual')}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            viewMode === 'individual'
              ? 'bg-sephora-black text-white'
              : 'bg-white text-primary-700 border border-primary-200 hover:bg-primary-50'
          }`}
        >
          <Users className="w-4 h-4 inline mr-2" />
          Individual Metrics
        </button>
      </div>

      {/* Team Member Cards */}
      {viewMode === 'individual' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-sephora-black">Team Members ({teamMembers.length})</h2>
            <button className="px-4 py-2 bg-white border border-primary-200 rounded-lg text-primary-700 hover:bg-primary-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>

          <div className="grid gap-6">
            {teamMembers.map((member) => {
              const completionRate = Math.round(
                (member.currentSprint.completed / member.currentSprint.committed) * 100
              );

              return (
                <div
                  key={member.id}
                  className="bg-white border border-primary-200 rounded-xl p-6 hover:border-accent-gold transition-all"
                >
                  <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="relative">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                        {member.avatar}
                      </div>
                      <div
                        className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${
                          member.status === 'available'
                            ? 'bg-green-500'
                            : member.status === 'busy'
                            ? 'bg-yellow-500'
                            : 'bg-gray-400'
                        }`}
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-sephora-black mb-1">
                            {member.name}
                          </h3>
                          <p className="text-sm text-primary-600">{member.role}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {completionRate >= 90 && (
                            <div className="p-2 bg-green-100 rounded-lg" title="High performer">
                              <Award className="w-5 h-5 text-green-600" />
                            </div>
                          )}
                          <button className="p-2 hover:bg-primary-100 rounded-lg transition-colors">
                            <MessageSquare className="w-5 h-5 text-primary-600" />
                          </button>
                        </div>
                      </div>

                      {/* Sprint Progress */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-primary-700">
                            Sprint Progress: {member.currentSprint.completed}/
                            {member.currentSprint.committed}
                          </span>
                          <span className="text-sm font-bold text-sephora-black">
                            {completionRate}%
                          </span>
                        </div>
                        <div className="w-full bg-primary-100 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-accent-gold to-accent-light-gold h-2 rounded-full transition-all"
                            style={{ width: `${completionRate}%` }}
                          />
                        </div>
                      </div>

                      {/* Metrics Grid */}
                      <div className="grid grid-cols-4 gap-4">
                        <div className="bg-primary-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-xs text-primary-600">Tasks</span>
                          </div>
                          <p className="text-xl font-bold text-sephora-black">
                            {member.metrics.tasksCompleted}
                          </p>
                        </div>

                        <div className="bg-primary-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <GitPullRequest className="w-4 h-4 text-blue-600" />
                            <span className="text-xs text-primary-600">Reviews</span>
                          </div>
                          <p className="text-xl font-bold text-sephora-black">
                            {member.metrics.codeReviews}
                          </p>
                        </div>

                        <div className="bg-primary-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Bug className="w-4 h-4 text-red-600" />
                            <span className="text-xs text-primary-600">Incidents</span>
                          </div>
                          <p className="text-xl font-bold text-sephora-black">
                            {member.metrics.incidentsResolved}
                          </p>
                        </div>

                        <div className="bg-primary-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-purple-600" />
                            <span className="text-xs text-primary-600">Avg Time</span>
                          </div>
                          <p className="text-xl font-bold text-sephora-black">
                            {member.metrics.avgResponseTime}h
                          </p>
                        </div>
                      </div>

                      {/* 1-on-1 Status */}
                      <div className="mt-4 flex items-center justify-between">
                        {member.metrics.nextOneOnOne ? (
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-blue-600" />
                            <span className="text-primary-600">
                              Next 1-on-1:{' '}
                              <span className="font-medium text-sephora-black">
                                {new Date(member.metrics.nextOneOnOne).toLocaleDateString()}
                              </span>
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-sm">
                            <AlertTriangle className="w-4 h-4 text-orange-600" />
                            <span className="text-orange-700 font-medium">No 1-on-1 scheduled</span>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button className="px-4 py-2 bg-white border border-primary-200 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors text-sm font-medium">
                            View Details
                          </button>
                          {!member.metrics.nextOneOnOne && (
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                              Schedule 1-on-1
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Team Overview */}
      {viewMode === 'overview' && (
        <div className="grid md:grid-cols-2 gap-8">
          {/* Upcoming 1-on-1s */}
          <div className="bg-white border border-primary-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-sephora-black">Upcoming 1-on-1s</h3>
              <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                View Calendar
              </button>
            </div>

            <div className="space-y-4">
              {upcomingOneOnOnes.slice(0, 3).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {member.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sephora-black">{member.name}</p>
                    <p className="text-sm text-primary-600">
                      {new Date(member.metrics.nextOneOnOne!).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <Calendar className="w-5 h-5 text-primary-400" />
                </div>
              ))}
            </div>
          </div>

          {/* Top Performers */}
          <div className="bg-white border border-primary-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-sephora-black">Top Performers (This Sprint)</h3>
              <Award className="w-6 h-6 text-accent-gold" />
            </div>

            <div className="space-y-4">
              {teamMembers
                .sort((a, b) => {
                  const rateA = a.currentSprint.completed / a.currentSprint.committed;
                  const rateB = b.currentSprint.completed / b.currentSprint.committed;
                  return rateB - rateA;
                })
                .slice(0, 3)
                .map((member, index) => {
                  const completionRate = Math.round(
                    (member.currentSprint.completed / member.currentSprint.committed) * 100
                  );

                  return (
                    <div
                      key={member.id}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-accent-gold/10 to-accent-light-gold/10 rounded-lg border border-accent-gold/20"
                    >
                      <div className="flex items-center justify-center w-8 h-8 bg-accent-gold rounded-full text-sephora-black font-bold">
                        {index + 1}
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                        {member.avatar}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sephora-black">{member.name}</p>
                        <p className="text-sm text-primary-600">
                          {member.currentSprint.completed} tasks • {completionRate}% complete
                        </p>
                      </div>
                      <Star className="w-5 h-5 text-accent-gold fill-accent-gold" />
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Action Items */}
      <div className="bg-white border border-primary-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-sephora-black mb-4">Quick Actions</h3>

        <div className="grid md:grid-cols-3 gap-4">
          <button className="p-4 border border-primary-200 rounded-lg hover:border-accent-gold hover:bg-accent-gold/5 transition-all text-left group">
            <Plus className="w-6 h-6 text-blue-600 mb-3 group-hover:scale-110 transition-transform" />
            <p className="font-semibold text-sephora-black mb-1">Assign Task</p>
            <p className="text-sm text-primary-600">Delegate work to team members</p>
          </button>

          <button className="p-4 border border-primary-200 rounded-lg hover:border-accent-gold hover:bg-accent-gold/5 transition-all text-left group">
            <Calendar className="w-6 h-6 text-purple-600 mb-3 group-hover:scale-110 transition-transform" />
            <p className="font-semibold text-sephora-black mb-1">Schedule Meeting</p>
            <p className="text-sm text-primary-600">Book team sync or 1-on-1</p>
          </button>

          <button className="p-4 border border-primary-200 rounded-lg hover:border-accent-gold hover:bg-accent-gold/5 transition-all text-left group">
            <Download className="w-6 h-6 text-green-600 mb-3 group-hover:scale-110 transition-transform" />
            <p className="font-semibold text-sephora-black mb-1">Export Report</p>
            <p className="text-sm text-primary-600">Generate team performance report</p>
          </button>
        </div>
      </div>
    </div>
  );
};
