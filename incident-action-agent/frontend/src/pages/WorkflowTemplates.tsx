import { useState } from 'react';
import {
  ShoppingBag,
  Flag,
  TrendingUp,
  Bug,
  Rocket,
  FlaskConical,
  Flame,
  Plus,
  Search,
  Filter,
  Star,
  Clock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface WorkflowTemplate {
  id: string;
  name: string;
  icon: any;
  category: 'launch' | 'quality' | 'analytics' | 'incident';
  description: string;
  color: string;
  gradient: string;
  usageCount: number;
  avgResolutionTime: string;
  successRate: number;
  steps: string[];
  triggers: string[];
  autoAssigns: string[];
  monitors: string[];
  featured?: boolean;
}

const templates: WorkflowTemplate[] = [
  {
    id: 'promo-launch',
    name: 'Promo Launch',
    icon: ShoppingBag,
    category: 'launch',
    description: 'Black Friday, holiday sales, and promotional campaigns. Tracks capacity, QA, and real-time metrics.',
    color: 'accent-gold',
    gradient: 'from-accent-gold to-accent-light-gold',
    usageCount: 47,
    avgResolutionTime: '4-6 days',
    successRate: 98,
    steps: [
      'Detect promo mention in Slack',
      'Create capacity check ticket',
      'Auto-assign Platform, Marketing Tech, QA',
      'Monitor checkout success rate & page load time',
      'Alert if conversion drops >5%',
      'Generate post-launch report',
    ],
    triggers: ['Slack message with "promo" or "sale"', 'Calendar event tagged "launch"'],
    autoAssigns: ['Platform Team (Infra)', 'Marketing Tech (Banners)', 'QA Team'],
    monitors: ['Checkout success rate', 'Page load time', 'Error spike', 'Conversion rate'],
    featured: true,
  },
  {
    id: 'banner-launch',
    name: 'Banner Launch',
    icon: Flag,
    category: 'launch',
    description: 'A/B tests, feature flags, and banner campaigns. Tracks CTR, engagement, and automatic rollback.',
    color: 'status-info',
    gradient: 'from-blue-500 to-blue-600',
    usageCount: 89,
    avgResolutionTime: '2-3 days',
    successRate: 95,
    steps: [
      'GitHub PR with "feature-flag" label',
      'Create tracking ticket in Jira',
      'Auto-assign Frontend, PM, Analytics',
      'Monitor click-through rate',
      'One-click rollback if metrics degrade',
      'Generate A/B test results',
    ],
    triggers: ['GitHub PR with "feature-flag" label', 'Banner config change'],
    autoAssigns: ['Frontend Dev', 'Product Manager', 'Analytics Team'],
    monitors: ['Click-through rate', 'Engagement metrics', 'Conversion impact'],
    featured: true,
  },
  {
    id: 'analytics-issue',
    name: 'Analytics Issue',
    icon: TrendingUp,
    category: 'analytics',
    description: 'BI dashboard anomalies, data pipeline issues, and revenue tracking problems.',
    color: 'purple-500',
    gradient: 'from-purple-500 to-purple-600',
    usageCount: 34,
    avgResolutionTime: '3-5 hours',
    successRate: 92,
    steps: [
      'BI dashboard anomaly detected',
      'Create investigation ticket',
      'Auto-assign Data Engineer, Analyst, Backend',
      'Check pipeline health & DB queries',
      'Perform data backfill if needed',
      'Add monitoring for similar patterns',
    ],
    triggers: ['BI dashboard anomaly', 'Revenue drop alert', 'Traffic spike'],
    autoAssigns: ['Data Engineer', 'Analyst', 'Backend On-call'],
    monitors: ['Data pipeline health', 'DB query performance', 'API logs'],
  },
  {
    id: 'bug-triage',
    name: 'Bug Triage',
    icon: Bug,
    category: 'quality',
    description: 'Automatic bug classification, severity routing, and owner assignment based on error stack traces.',
    color: 'status-error',
    gradient: 'from-red-500 to-red-600',
    usageCount: 156,
    avgResolutionTime: '1-2 days',
    successRate: 88,
    steps: [
      'User report or Sentry error detected',
      'Auto-classify: P0/P1/P2/P3',
      'Assign based on error stack trace',
      'Escalate if P0 + no response in 15min',
      'Link to similar past bugs',
      'Track PR link and deploy verification',
    ],
    triggers: ['User report', 'Sentry error', 'Support ticket'],
    autoAssigns: ['Service owner from stack trace', 'On-call if P0/P1'],
    monitors: ['Error rate', 'User impact', 'Similar bug patterns'],
    featured: true,
  },
  {
    id: 'release',
    name: 'Release',
    icon: Rocket,
    category: 'launch',
    description: 'Automated release tracking with canary rollout, smoke tests, and rollback capabilities.',
    color: 'green-500',
    gradient: 'from-green-500 to-green-600',
    usageCount: 203,
    avgResolutionTime: '2-4 hours',
    successRate: 97,
    steps: [
      'Git tag or deploy webhook triggered',
      'Check: Tests passed, coverage >80%, no P0 bugs',
      'Rollout: Canary → 10% → 50% → 100%',
      'Monitor error rates & latency p95',
      'Run smoke tests on critical paths',
      'Auto-post to #engineering on success',
    ],
    triggers: ['Git tag created', 'Deploy webhook', 'CI/CD pipeline'],
    autoAssigns: ['Release Manager', 'Platform Team', 'QA Team'],
    monitors: ['Error rates', 'Latency p95', 'User complaints', 'Critical path health'],
  },
  {
    id: 'qa-regression',
    name: 'QA Regression',
    icon: FlaskConical,
    category: 'quality',
    description: 'Weekly test suite analysis, flaky test detection, and coverage trend tracking.',
    color: 'indigo-500',
    gradient: 'from-indigo-500 to-indigo-600',
    usageCount: 67,
    avgResolutionTime: '1-3 days',
    successRate: 90,
    steps: [
      'Weekly test suite run completed',
      'Create tickets for new failures',
      'Assign to last commit author',
      'Track flaky vs consistent failures',
      'Generate coverage trends report',
      'Suggest test improvements',
    ],
    triggers: ['Weekly test suite', 'Coverage drop >5%', 'Flaky test detection'],
    autoAssigns: ['Last commit author on failing file', 'QA Lead'],
    monitors: ['Test coverage %', 'Flakiness rate', 'New regressions'],
  },
  {
    id: 'outage',
    name: 'Outage',
    icon: Flame,
    category: 'incident',
    description: 'Traditional incident management with war room, timeline capture, and AI-generated postmortem.',
    color: 'status-error',
    gradient: 'from-orange-500 to-red-600',
    usageCount: 23,
    avgResolutionTime: '45 minutes',
    successRate: 100,
    steps: [
      'Alert from monitoring triggered',
      'Create war room in Slack',
      'Page on-call rotation',
      'Auto-capture timeline (messages, deploys)',
      'Update status page',
      'Generate AI postmortem draft',
    ],
    triggers: ['PagerDuty alert', 'Datadog anomaly', 'Manual trigger'],
    autoAssigns: ['On-call rotation', 'Incident Commander'],
    monitors: ['Service health', 'Error rates', 'Customer impact', 'MTTR'],
    featured: true,
  },
];

export const WorkflowTemplates = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Templates', count: templates.length },
    { id: 'launch', label: 'Launches', count: templates.filter((t) => t.category === 'launch').length },
    { id: 'quality', label: 'Quality', count: templates.filter((t) => t.category === 'quality').length },
    { id: 'analytics', label: 'Analytics', count: templates.filter((t) => t.category === 'analytics').length },
    { id: 'incident', label: 'Incidents', count: templates.filter((t) => t.category === 'incident').length },
  ];

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredTemplates = templates.filter((t) => t.featured);

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">Workflow Templates</h1>
          <p className="text-primary-600">
            Pre-built workflows for common scenarios. One-click to activate.
          </p>
        </div>
        <button className="px-4 py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Custom Template
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
          />
        </div>
        <button className="px-4 py-3 bg-white border border-primary-200 rounded-xl hover:border-accent-gold transition-colors flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
              selectedCategory === category.id
                ? 'bg-accent-gold text-sephora-black'
                : 'bg-white text-primary-700 hover:bg-primary-50 border border-primary-200'
            }`}
          >
            {category.label} ({category.count})
          </button>
        ))}
      </div>

      {/* Featured Templates */}
      {selectedCategory === 'all' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-accent-gold fill-accent-gold" />
            <h2 className="text-xl font-bold text-sephora-black">Featured Templates</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {featuredTemplates.map((template) => {
              const Icon = template.icon;
              return (
                <div
                  key={template.id}
                  className="bg-white rounded-2xl border-2 border-accent-gold shadow-lg hover:shadow-xl transition-all p-6 space-y-4 relative overflow-hidden group cursor-pointer"
                >
                  {/* Featured Badge */}
                  <div className="absolute top-4 right-4">
                    <div className="bg-accent-gold px-3 py-1 rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-sephora-black" />
                      <span className="text-xs font-bold text-sephora-black">FEATURED</span>
                    </div>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-start gap-4">
                    <div className={`p-3 bg-gradient-to-br ${template.gradient} rounded-xl`}>
                      <Icon className="w-6 h-6 text-white" strokeWidth={2} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-sephora-black mb-1">{template.name}</h3>
                      <p className="text-sm text-primary-600">{template.description}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-status-success" />
                      <span className="text-primary-700">
                        <span className="font-semibold text-sephora-black">{template.successRate}%</span> success
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary-500" />
                      <span className="text-primary-700">
                        <span className="font-semibold text-sephora-black">{template.avgResolutionTime}</span> avg
                      </span>
                    </div>
                    <div className="text-primary-700">
                      <span className="font-semibold text-sephora-black">{template.usageCount}</span> uses
                    </div>
                  </div>

                  {/* Quick Preview */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-primary-700 uppercase">Workflow Steps</div>
                    <div className="space-y-1">
                      {template.steps.slice(0, 3).map((step, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm text-primary-600">
                          <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 mt-0.5">
                            {idx + 1}
                          </div>
                          <span>{step}</span>
                        </div>
                      ))}
                      {template.steps.length > 3 && (
                        <div className="text-xs text-primary-500 ml-7">
                          +{template.steps.length - 3} more steps...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CTA */}
                  <button className="w-full py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-lg hover:shadow-md transition-all">
                    Activate Template
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* All Templates */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-sephora-black">
          {selectedCategory === 'all' ? 'All Templates' : categories.find((c) => c.id === selectedCategory)?.label}
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {filteredTemplates.map((template) => {
            const Icon = template.icon;
            return (
              <div
                key={template.id}
                className="bg-white rounded-xl border border-primary-200 hover:border-accent-gold shadow-sm hover:shadow-md transition-all p-5 cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`p-3 bg-gradient-to-br ${template.gradient} rounded-lg flex-shrink-0`}>
                    <Icon className="w-5 h-5 text-white" strokeWidth={2} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-sephora-black mb-1">{template.name}</h3>
                        <p className="text-sm text-primary-600">{template.description}</p>
                      </div>
                      {template.featured && (
                        <Star className="w-5 h-5 text-accent-gold fill-accent-gold flex-shrink-0" />
                      )}
                    </div>

                    {/* Mini Stats */}
                    <div className="flex items-center gap-4 text-xs text-primary-500 mb-3">
                      <span>{template.usageCount} uses</span>
                      <span>•</span>
                      <span>{template.avgResolutionTime} avg</span>
                      <span>•</span>
                      <span>{template.successRate}% success</span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      {template.triggers.slice(0, 2).map((trigger, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary-50 text-primary-700 rounded-md text-xs"
                        >
                          {trigger}
                        </span>
                      ))}
                      {template.triggers.length > 2 && (
                        <span className="px-2 py-1 bg-primary-50 text-primary-500 rounded-md text-xs">
                          +{template.triggers.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <button className="px-4 py-2 bg-primary-50 hover:bg-accent-gold/10 border border-primary-200 hover:border-accent-gold text-primary-700 hover:text-sephora-black font-medium rounded-lg transition-all text-sm opacity-0 group-hover:opacity-100">
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-sephora-black mb-2">No templates found</h3>
          <p className="text-primary-600 mb-6">Try adjusting your search or filters</p>
          <button className="px-6 py-2 bg-accent-gold text-sephora-black font-semibold rounded-lg hover:shadow-md transition-all">
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
