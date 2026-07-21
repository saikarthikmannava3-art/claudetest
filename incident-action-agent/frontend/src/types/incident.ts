export type IncidentSeverity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentStatus = 'active' | 'investigating' | 'mitigating' | 'resolved' | 'closed';
export type ActionStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface Alert {
  id: string;
  source: string; // 'datadog', 'grafana', 'prometheus', etc.
  title: string;
  description: string;
  severity: IncidentSeverity;
  timestamp: string;
  tags: string[];
  metadata: Record<string, any>;
}

export interface LogEntry {
  timestamp: string;
  level: 'debug' | 'info' | 'warning' | 'error' | 'critical';
  message: string;
  service: string;
  trace_id?: string;
  metadata: Record<string, any>;
}

export interface Deployment {
  id: string;
  service: string;
  version: string;
  environment: string;
  deployed_at: string;
  deployed_by: string;
  commit_hash: string;
  status: 'success' | 'failed' | 'in_progress';
}

export interface JiraTicket {
  key: string;
  summary: string;
  status: string;
  assignee?: string;
  priority: string;
  created: string;
  updated: string;
  url: string;
}

export interface SuggestedAction {
  id: string;
  type: 'rollback' | 'restart' | 'scale' | 'config_change' | 'cache_clear' | 'escalate' | 'investigate';
  title: string;
  description: string;
  confidence: number; // 0-1
  command?: string;
  status: ActionStatus;
  executed_at?: string;
  result?: string;
}

export interface AIAnalysis {
  summary: string;
  likely_cause: string;
  confidence: number; // 0-1
  affected_components: string[];
  similar_incidents: string[];
  recommended_actions: SuggestedAction[];
  analysis_timestamp: string;
}

export interface SlackThread {
  thread_id: string;
  channel: string;
  url: string;
  message_count: number;
  last_update: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  created_at: string;
  updated_at: string;
  resolved_at?: string;

  // Context
  alert: Alert;
  logs: LogEntry[];
  recent_deployments: Deployment[];
  related_tickets: JiraTicket[];

  // AI Analysis
  analysis?: AIAnalysis;

  // Actions
  jira_ticket?: JiraTicket;
  slack_thread?: SlackThread;

  // Service info
  service: string;
  owner: string;
  branch?: string; // Git branch where incident occurred
  runbook_url?: string;

  // Metrics
  mttr?: number; // Mean time to resolution in minutes
  impact_score?: number; // 0-100
}

export interface IncidentMetrics {
  total_incidents: number;
  active_incidents: number;
  incidents_today: number;
  incidents_this_week: number;
  avg_mttr: number; // minutes
  resolution_rate: number; // percentage
  by_severity: Record<IncidentSeverity, number>;
  by_service: Record<string, number>;
  trend_data: {
    date: string;
    count: number;
    avg_mttr: number;
  }[];
}

export interface Postmortem {
  incident_id: string;
  title: string;
  created_at: string;
  summary: string;
  timeline: {
    timestamp: string;
    event: string;
  }[];
  root_cause: string;
  impact: string;
  resolution: string;
  action_items: {
    description: string;
    assignee: string;
    jira_ticket?: string;
    status: 'pending' | 'in_progress' | 'completed';
  }[];
  lessons_learned: string[];
}
