import { useState, useEffect, useCallback } from 'react';
import {
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Calendar,
  Tag,
  ShoppingBag,
  RefreshCw,
  Filter,
  Search,
  MessageSquare,
  Wifi,
  WifiOff,
  Loader2,
  Zap,
  Bug,
  BookOpen,
  FileText,
  X,
} from 'lucide-react';
import axios from 'axios';

// Always use real API for Jira (no auth required, connects to jira.sephora.com)
const jiraApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

interface JiraTicket {
  key: string;
  summary: string;
  status: string;
  priority: string;
  assignee: string | null;
  reporter: string | null;
  created: string;
  updated: string;
  labels: string[];
  description: string | null;
  project: string;
  issueType: string;
  fixVersions: string[];
  sprint: string | null;
  url: string;
}

interface Sprint {
  id: number;
  name: string;
  state: string;
  startDate: string | null;
  endDate: string | null;
}

interface FixVersion {
  id: string;
  name: string;
  released: boolean;
  releaseDate: string | null;
}

export const JiraIntegration = () => {
  const [tickets, setTickets] = useState<JiraTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSprint, setSelectedSprint] = useState<string>('all');
  const [selectedFixVersion, setSelectedFixVersion] = useState<string>('all');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [connectionUser, setConnectionUser] = useState<string | null>(null);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [fixVersions, setFixVersions] = useState<FixVersion[]>([]);

  const fetchTickets = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setError(null);

      // Build server-side query params
      const params: Record<string, string> = {
        labels: 'P13N-MARVELS',
        limit: '100',
      };

      // Server-side sprint filter
      if (selectedSprint !== 'all') {
        params.sprint = selectedSprint === 'current' ? 'current' : selectedSprint;
      }

      // Server-side fix version filter
      if (selectedFixVersion !== 'all') {
        params.fix_version = selectedFixVersion;
      }

      // Server-side issue type filter
      if (selectedType !== 'all') {
        params.issue_type = selectedType;
      }

      // Server-side date filter
      if (dateRange !== 'all') {
        const now = new Date();
        let afterDate: string | null = null;
        switch (dateRange) {
          case 'today':
            afterDate = now.toISOString().split('T')[0];
            break;
          case 'week':
            now.setDate(now.getDate() - 7);
            afterDate = now.toISOString().split('T')[0];
            break;
          case '2weeks':
            now.setDate(now.getDate() - 14);
            afterDate = now.toISOString().split('T')[0];
            break;
          case 'month':
            now.setMonth(now.getMonth() - 1);
            afterDate = now.toISOString().split('T')[0];
            break;
          case '3months':
            now.setMonth(now.getMonth() - 3);
            afterDate = now.toISOString().split('T')[0];
            break;
        }
        if (afterDate) {
          params.updated_after = afterDate;
        }
      }

      const response = await jiraApi.get('/integrations/jira/issues', { params });

      if (response.data.success) {
        setTickets(response.data.issues);
        setConnected(true);
        setLastSynced(new Date());
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch tickets';
      setError(errorMsg);
      setConnected(false);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedSprint, selectedFixVersion, selectedType, dateRange]);

  const fetchSprints = useCallback(async () => {
    try {
      const response = await jiraApi.get('/integrations/jira/sprints');
      if (response.data.success) {
        setSprints(response.data.sprints);
      }
    } catch {
      console.error('Failed to fetch sprints');
    }
  }, []);

  const fetchFixVersions = useCallback(async () => {
    try {
      const response = await jiraApi.get('/integrations/jira/fix-versions');
      if (response.data.success) {
        setFixVersions(response.data.versions);
      }
    } catch {
      console.error('Failed to fetch fix versions');
    }
  }, []);

  // Initial load — stagger calls to avoid Jira 429 rate limit
  useEffect(() => {
    fetchTickets();
    const sprintTimer = setTimeout(() => fetchSprints(), 2000);
    const versionTimer = setTimeout(() => fetchFixVersions(), 4000);
    return () => {
      clearTimeout(sprintTimer);
      clearTimeout(versionTimer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refetch tickets when server-side filters change (skip initial render)
  const [filtersReady, setFiltersReady] = useState(false);
  useEffect(() => {
    if (filtersReady) {
      fetchTickets();
    } else {
      setFiltersReady(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSprint, selectedFixVersion, selectedType, dateRange]);

  // Get unique values from data for client-side filters
  const uniqueStatuses = [...new Set(tickets.map((t) => t.status).filter(Boolean))].sort();
  const uniquePriorities = [...new Set(tickets.map((t) => t.priority).filter(Boolean))].sort();
  const uniqueAssignees = [...new Set(tickets.map((t) => t.assignee).filter(Boolean) as string[])].sort();

  // Client-side filtering (search, priority, status, assignee)
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      searchQuery === '' ||
      ticket.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.labels?.some((label) => label.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ticket.assignee?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = selectedPriority === 'all' || ticket.priority === selectedPriority;
    const matchesStatus = selectedStatus === 'all' || ticket.status === selectedStatus;
    const matchesAssignee = selectedAssignee === 'all' || ticket.assignee === selectedAssignee;

    return matchesSearch && matchesPriority && matchesStatus && matchesAssignee;
  });

  const hasActiveFilters =
    searchQuery || selectedPriority !== 'all' || selectedStatus !== 'all' || selectedType !== 'all' ||
    selectedSprint !== 'all' || selectedFixVersion !== 'all' || selectedAssignee !== 'all' || dateRange !== 'all';

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedPriority('all');
    setSelectedStatus('all');
    setSelectedType('all');
    setSelectedSprint('all');
    setSelectedFixVersion('all');
    setSelectedAssignee('all');
    setDateRange('all');
  };

  const getIssueTypeIcon = (type: string) => {
    const t = type?.toLowerCase();
    if (t === 'bug') return <Bug className="w-4 h-4 text-red-500" />;
    if (t === 'story') return <BookOpen className="w-4 h-4 text-green-500" />;
    if (t === 'spike') return <Zap className="w-4 h-4 text-purple-500" />;
    if (t === 'task') return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
    if (t === 'sub-task') return <FileText className="w-4 h-4 text-gray-500" />;
    return <FileText className="w-4 h-4 text-gray-500" />;
  };

  const getPriorityColor = (priority: string) => {
    const p = priority?.toLowerCase();
    if (p === 'highest' || p === 'blocker') return 'text-red-600 bg-red-50 border-red-200';
    if (p === 'high') return 'text-orange-600 bg-orange-50 border-orange-200';
    if (p === 'medium') return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (p === 'low') return 'text-blue-600 bg-blue-50 border-blue-200';
    if (p === 'lowest') return 'text-gray-500 bg-gray-50 border-gray-200';
    return 'text-gray-500 bg-gray-50 border-gray-200';
  };

  const getStatusColor = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'done' || s === 'closed' || s === 'resolved') return 'text-green-600 bg-green-50 border-green-200';
    if (s === 'in progress' || s === 'in development') return 'text-blue-600 bg-blue-50 border-blue-200';
    if (s === 'in review' || s === 'code review' || s === 'in qa') return 'text-purple-600 bg-purple-50 border-purple-200';
    if (s === 'open' || s === 'to do' || s === 'backlog' || s === 'reopened') return 'text-gray-600 bg-gray-50 border-gray-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getStatusIcon = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'done' || s === 'closed' || s === 'resolved') return CheckCircle2;
    if (s === 'in progress' || s === 'in development') return Clock;
    if (s === 'in review' || s === 'code review') return AlertCircle;
    return Clock;
  };

  const stats = {
    total: tickets.length,
    inProgress: tickets.filter((t) => t.status?.toLowerCase().includes('progress')).length,
    done: tickets.filter((t) => ['done', 'closed', 'resolved'].includes(t.status?.toLowerCase())).length,
    critical: tickets.filter((t) => ['highest', 'blocker'].includes(t.priority?.toLowerCase())).length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-accent-gold animate-spin mx-auto" />
          <p className="text-primary-600 text-lg">Connecting to Sephora Jira...</p>
          <p className="text-primary-400 text-sm">jira.sephora.com</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2 flex items-center gap-3">
            Jira Integration
            {connected ? (
              <span className="px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-semibold rounded-full flex items-center gap-1">
                <Wifi className="w-3 h-3" />
                Connected
              </span>
            ) : (
              <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-semibold rounded-full flex items-center gap-1">
                <WifiOff className="w-3 h-3" />
                Disconnected
              </span>
            )}
          </h1>
          <p className="text-primary-600">
            jira.sephora.com &bull; Project PDE &bull; Label: P13N-MARVELS
            {connectionUser && <span> &bull; Authenticated as <strong>{connectionUser}</strong></span>}
            {lastSynced && (
              <span> &bull; Synced {lastSynced.toLocaleTimeString()}</span>
            )}
          </p>
        </div>

        <button
          onClick={fetchTickets}
          disabled={isRefreshing}
          className="px-4 py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-red-800 font-medium">Connection Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
          <button
            onClick={fetchTickets}
            className="ml-auto px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-primary-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-primary-600">Total Tickets</p>
            <ShoppingBag className="w-5 h-5 text-accent-gold" />
          </div>
          <p className="text-3xl font-bold text-sephora-black">{stats.total}</p>
        </div>

        <div className="bg-white rounded-xl border border-primary-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-primary-600">In Progress</p>
            <Clock className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-sephora-black">{stats.inProgress}</p>
        </div>

        <div className="bg-white rounded-xl border border-primary-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-primary-600">Completed</p>
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-sephora-black">{stats.done}</p>
        </div>

        <div className="bg-white rounded-xl border border-primary-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-primary-600">Critical</p>
            <AlertCircle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-sephora-black">{stats.critical}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-primary-200 shadow-sm p-6 space-y-4">
        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
            <input
              type="text"
              placeholder="Search tickets by key, summary, assignee, or labels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-primary-50 border border-primary-200 rounded-lg focus:border-accent-gold outline-none transition-colors"
            />
          </div>
        </div>

        {/* Issue Type Quick Filters */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-primary-700 mr-1">Type:</span>
          {['all', 'Story', 'Bug', 'Task', 'Spike', 'Sub-task'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type === 'all' ? 'all' : type)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                selectedType === type
                  ? 'bg-accent-gold text-sephora-black shadow-sm'
                  : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
              }`}
            >
              {type !== 'all' && getIssueTypeIcon(type)}
              {type === 'all' ? 'All Types' : type}
            </button>
          ))}
        </div>

        {/* Row 2: Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium text-primary-700">Filters:</span>
          </div>

          {/* Sprint */}
          <select
            value={selectedSprint}
            onChange={(e) => setSelectedSprint(e.target.value)}
            className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none"
          >
            <option value="all">All Sprints</option>
            <option value="current">Current Sprint</option>
            {sprints.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} {s.state === 'active' ? '(Active)' : ''}
              </option>
            ))}
          </select>

          {/* Fix Version */}
          <select
            value={selectedFixVersion}
            onChange={(e) => setSelectedFixVersion(e.target.value)}
            className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none"
          >
            <option value="all">All Fix Versions</option>
            {fixVersions.map((v) => (
              <option key={v.id} value={v.name}>
                {v.name} {v.released ? '(Released)' : ''}
              </option>
            ))}
          </select>

          {/* Priority */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none"
          >
            <option value="all">All Priorities</option>
            {uniquePriorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {/* Status */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none"
          >
            <option value="all">All Statuses</option>
            {uniqueStatuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Assignee */}
          <select
            value={selectedAssignee}
            onChange={(e) => setSelectedAssignee(e.target.value)}
            className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none"
          >
            <option value="all">All Assignees</option>
            {uniqueAssignees.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          {/* Date Range */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 bg-white border border-primary-200 rounded-lg text-sm focus:border-accent-gold outline-none"
          >
            <option value="all">All Time</option>
            <option value="today">Updated Today</option>
            <option value="week">Last 7 Days</option>
            <option value="2weeks">Last 2 Weeks</option>
            <option value="month">Last Month</option>
            <option value="3months">Last 3 Months</option>
          </select>
        </div>

        {/* Active Filters & Count */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear All Filters
              </button>
            )}
          </div>
          <span className="text-sm text-primary-500">
            {filteredTickets.length} of {tickets.length} tickets
            {hasActiveFilters && ' (filtered)'}
          </span>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.map((ticket) => {
          const StatusIcon = getStatusIcon(ticket.status);

          return (
            <div
              key={ticket.key}
              className="bg-white rounded-xl border border-primary-200 hover:border-accent-gold shadow-sm hover:shadow-md transition-all p-6 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  {/* Ticket Key */}
                  <div className="flex-shrink-0">
                    <a
                      href={ticket.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-primary-100 hover:bg-accent-gold/20 border border-primary-200 rounded-lg font-mono text-sm font-semibold text-sephora-black flex items-center gap-2 transition-colors"
                    >
                      {ticket.key}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Title & Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-sephora-black mb-2">{ticket.summary}</h3>
                    {ticket.description && (
                      <p className="text-sm text-primary-600 mb-3 line-clamp-2">
                        {ticket.description.replace(/h3\.\s*/g, '').replace(/\{[^}]*\}/g, '').substring(0, 200)}
                        {ticket.description.length > 200 ? '...' : ''}
                      </p>
                    )}

                    {/* Meta */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-primary-600">
                      {ticket.assignee && (
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span className="font-medium text-sephora-black">{ticket.assignee}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Updated {new Date(ticket.updated).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {getIssueTypeIcon(ticket.issueType)}
                        <span>{ticket.issueType} &bull; {ticket.project}</span>
                      </div>
                      {ticket.sprint && (
                        <div className="flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-purple-500" />
                          <span className="text-purple-600">{ticket.sprint}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status & Priority */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <div className={`px-3 py-1 rounded-lg flex items-center gap-2 border ${getStatusColor(ticket.status)}`}>
                    <StatusIcon className="w-4 h-4" />
                    <span className="text-sm font-semibold">{ticket.status}</span>
                  </div>
                  {ticket.priority && (
                    <div className={`px-3 py-1 rounded-lg border ${getPriorityColor(ticket.priority)}`}>
                      <span className="text-sm font-bold">{ticket.priority}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Labels, Fix Versions */}
              {(ticket.labels?.length > 0 || ticket.fixVersions?.length > 0) && (
                <div className="flex items-center justify-between pt-3 border-t border-primary-100">
                  <div className="flex flex-wrap gap-2">
                    {ticket.labels?.map((label, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-primary-50 text-primary-700 rounded-md text-xs font-medium flex items-center gap-1"
                      >
                        <Tag className="w-3 h-3" />
                        {label}
                      </span>
                    ))}
                    {ticket.fixVersions?.map((v, idx) => (
                      <span
                        key={`fv-${idx}`}
                        className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium flex items-center gap-1 border border-blue-200"
                      >
                        <MessageSquare className="w-3 h-3" />
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {!loading && filteredTickets.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-sephora-black mb-2">No tickets found</h3>
          <p className="text-primary-600 mb-6">
            {tickets.length === 0
              ? 'No P13N-MARVELS tickets found in Jira. Check your connection and filters.'
              : 'Try adjusting your search or filters'}
          </p>
          <button
            onClick={clearAllFilters}
            className="px-6 py-2 bg-accent-gold text-sephora-black font-semibold rounded-lg hover:shadow-md transition-all"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
