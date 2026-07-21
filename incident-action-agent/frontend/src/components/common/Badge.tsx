import type { IncidentSeverity, IncidentStatus } from '../../types/incident';

interface BadgeProps {
  variant: 'severity' | 'status' | 'quality' | 'custom';
  value: string;
  className?: string;
}

const severityColors: Record<IncidentSeverity, string> = {
  critical: 'bg-status-critical text-white',
  high: 'bg-status-error text-white',
  medium: 'bg-status-warning text-white',
  low: 'bg-status-info text-white',
};

const statusColors: Record<IncidentStatus, string> = {
  active: 'bg-status-error text-white',
  investigating: 'bg-status-warning text-white',
  mitigating: 'bg-status-info text-white',
  resolved: 'bg-status-success text-white',
  closed: 'bg-primary-300 text-primary-700',
};

const qualityColors: Record<string, string> = {
  A: 'bg-quality-excellent text-white',
  B: 'bg-quality-good text-white',
  C: 'bg-quality-fair text-white',
  D: 'bg-quality-poor text-white',
  E: 'bg-quality-critical text-white',
  passed: 'bg-quality-good text-white',
  failed: 'bg-quality-critical text-white',
  warning: 'bg-quality-fair text-white',
};

export const Badge = ({ variant, value, className = '' }: BadgeProps) => {
  let colorClass = 'bg-primary-200 text-primary-700';

  if (variant === 'severity') {
    colorClass = severityColors[value as IncidentSeverity] || colorClass;
  } else if (variant === 'status') {
    colorClass = statusColors[value as IncidentStatus] || colorClass;
  } else if (variant === 'quality') {
    colorClass = qualityColors[value] || colorClass;
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${colorClass} ${className}`}
    >
      {value}
    </span>
  );
};
