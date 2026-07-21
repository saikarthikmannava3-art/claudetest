export type QualityGate = 'passed' | 'failed' | 'warning';
export type Severity = 'blocker' | 'critical' | 'major' | 'minor' | 'info';
export type IssueType = 'bug' | 'vulnerability' | 'code_smell' | 'security_hotspot';

export interface SonarQubeMetric {
  key: string;
  name: string;
  value: string;
  bestValue?: boolean;
}

export interface SonarQubeIssue {
  key: string;
  rule: string;
  severity: Severity;
  component: string;
  line?: number;
  message: string;
  type: IssueType;
  status: string;
  effort?: string;
  debt?: string;
  assignee?: string;
  creationDate: string;
  updateDate: string;
}

export interface SonarQubeProject {
  key: string;
  name: string;
  qualifier: string;
  visibility: 'public' | 'private';
  lastAnalysisDate?: string;
}

export interface QualityMetrics {
  // Overview
  quality_gate: QualityGate;
  quality_gate_details?: string;

  // Reliability
  bugs: number;
  reliability_rating: 'A' | 'B' | 'C' | 'D' | 'E';

  // Security
  vulnerabilities: number;
  security_rating: 'A' | 'B' | 'C' | 'D' | 'E';
  security_hotspots: number;
  security_review_rating: 'A' | 'B' | 'C' | 'D' | 'E';

  // Maintainability
  code_smells: number;
  technical_debt: string; // e.g., "2d 3h"
  technical_debt_ratio: number; // percentage
  maintainability_rating: 'A' | 'B' | 'C' | 'D' | 'E';

  // Coverage
  coverage: number; // percentage
  line_coverage: number;
  branch_coverage: number;
  lines_to_cover: number;
  uncovered_lines: number;

  // Duplications
  duplicated_lines_density: number; // percentage
  duplicated_blocks: number;
  duplicated_files: number;

  // Size
  lines_of_code: number;
  ncloc: number; // Non-commenting lines of code
  files: number;
  directories: number;
  functions: number;
  classes: number;
  statements: number;

  // Complexity
  complexity: number;
  cognitive_complexity: number;
  cyclomatic_complexity: number;

  // Issues by severity
  issues_by_severity: Record<Severity, number>;
  issues_by_type: Record<IssueType, number>;
}

export interface CodeQualityTrend {
  date: string;
  bugs: number;
  vulnerabilities: number;
  code_smells: number;
  coverage: number;
  technical_debt_ratio: number;
  quality_gate: QualityGate;
}

export interface ServiceQuality {
  service_name: string;
  repository: string;
  branch: string;
  last_scan: string;
  metrics: QualityMetrics;
  sonarqube_project: SonarQubeProject;
  top_issues: SonarQubeIssue[];
  trend: CodeQualityTrend[];
}

export interface AlertQuality {
  alert_name: string;
  total_triggers: number;
  false_positives: number;
  true_positives: number;
  accuracy: number; // percentage
  avg_resolution_time: number; // minutes
  last_triggered: string;
  severity_distribution: Record<string, number>;
  quality_score: number; // 0-100
}

export interface LogQuality {
  service: string;
  log_volume: number; // logs per hour
  error_rate: number; // percentage
  structured_logs: number; // percentage of logs that are properly structured
  log_levels: Record<string, number>;
  missing_context: number; // percentage of logs missing trace IDs or context
  quality_score: number; // 0-100
}

export interface OverallQuality {
  codebase: {
    total_projects: number;
    passing_quality_gate: number;
    avg_coverage: number;
    total_bugs: number;
    total_vulnerabilities: number;
    overall_rating: 'A' | 'B' | 'C' | 'D' | 'E';
  };
  monitoring: {
    total_alerts: number;
    avg_alert_accuracy: number;
    noisy_alerts: number;
    coverage_gaps: string[];
  };
  logging: {
    avg_structured_percentage: number;
    services_with_tracing: number;
    total_services: number;
  };
}
