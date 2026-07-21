import { useState } from 'react';
import {
  ExternalLink,
  Plus,
  Edit,
  Trash2,
  FileText,
  MessageCircle,
  Mail,
  Globe,
  Code,
  Activity,
  Bell,
  Search,
  Star,
} from 'lucide-react';

interface QuickLink {
  id: string;
  title: string;
  url: string;
  description: string;
  category: 'collaboration' | 'development' | 'monitoring' | 'custom';
  icon: any;
  color: string;
  gradient: string;
}

const externalTools: QuickLink[] = [
  // Collaboration Tools
  {
    id: 'jira',
    title: 'Jira Board',
    url: 'https://jira.sephora.com/secure/RapidBoard.jspa?rapidView=1590&selectedIssue=PDE-718&quickFilter=14870',
    description: 'Your sprint board - Issue tracking and project management',
    category: 'collaboration',
    icon: FileText,
    color: 'blue-600',
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    id: 'confluence',
    title: 'Confluence',
    url: 'https://sephora.atlassian.net/wiki',
    description: 'Team documentation and knowledge base',
    category: 'collaboration',
    icon: FileText,
    color: 'blue-500',
    gradient: 'from-blue-400 to-blue-500',
  },
  {
    id: 'teams',
    title: 'Microsoft Teams',
    url: 'https://teams.microsoft.com',
    description: 'Team chat and collaboration',
    category: 'collaboration',
    icon: MessageCircle,
    color: 'purple-600',
    gradient: 'from-purple-500 to-purple-600',
  },
  {
    id: 'outlook',
    title: 'Outlook',
    url: 'https://outlook.office.com',
    description: 'Email and calendar',
    category: 'collaboration',
    icon: Mail,
    color: 'blue-700',
    gradient: 'from-blue-600 to-blue-700',
  },
  {
    id: 'lucid',
    title: 'Lucid Chart',
    url: 'https://lucid.app',
    description: 'Diagrams and visual collaboration',
    category: 'collaboration',
    icon: Globe,
    color: 'orange-500',
    gradient: 'from-orange-400 to-orange-500',
  },

  // Development Tools
  {
    id: 'github',
    title: 'GitHub',
    url: 'https://github.com/sephora',
    description: 'Source code repository',
    category: 'development',
    icon: Code,
    color: 'gray-900',
    gradient: 'from-gray-800 to-gray-900',
  },

  // Monitoring Tools
  {
    id: 'datadog',
    title: 'Datadog',
    url: 'https://app.datadoghq.com',
    description: 'Infrastructure monitoring and APM',
    category: 'monitoring',
    icon: Activity,
    color: 'purple-700',
    gradient: 'from-purple-600 to-purple-700',
  },
  {
    id: 'pagerduty',
    title: 'PagerDuty',
    url: 'https://sephora.pagerduty.com',
    description: 'Incident management and on-call',
    category: 'monitoring',
    icon: Bell,
    color: 'green-600',
    gradient: 'from-green-500 to-green-600',
  },
];

export const QuickLinks = () => {
  const [links] = useState<QuickLink[]>(externalTools);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { value: 'all', label: 'All Tools', count: links.length },
    {
      value: 'collaboration',
      label: 'Collaboration',
      count: links.filter((l) => l.category === 'collaboration').length,
    },
    {
      value: 'development',
      label: 'Development',
      count: links.filter((l) => l.category === 'development').length,
    },
    {
      value: 'monitoring',
      label: 'Monitoring',
      count: links.filter((l) => l.category === 'monitoring').length,
    },
    {
      value: 'custom',
      label: 'Custom Links',
      count: links.filter((l) => l.category === 'custom').length,
    },
  ];

  const filteredLinks = links.filter((link) => {
    const matchesCategory = selectedCategory === 'all' || link.category === selectedCategory;
    const matchesSearch =
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">Quick Links</h1>
          <p className="text-primary-600">One-click access to all your essential tools</p>
        </div>

        <button className="px-4 py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Custom Link
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
        <input
          type="text"
          placeholder="Search tools..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
        />
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.value}
            onClick={() => setSelectedCategory(category.value)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
              selectedCategory === category.value
                ? 'bg-accent-gold text-sephora-black'
                : 'bg-white text-primary-700 hover:bg-primary-50 border border-primary-200'
            }`}
          >
            {category.label} ({category.count})
          </button>
        ))}
      </div>

      {/* Links Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredLinks.map((link) => {
          const Icon = link.icon;
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <div className="bg-white rounded-2xl border border-primary-200 hover:border-accent-gold shadow-sm hover:shadow-lg transition-all p-6 space-y-4 h-full">
                {/* Icon */}
                <div className="flex items-start justify-between">
                  <div className={`p-4 bg-gradient-to-br ${link.gradient} rounded-xl`}>
                    <Icon className="w-6 h-6 text-white" strokeWidth={2} />
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      className="p-1.5 hover:bg-accent-gold/10 rounded-lg transition-colors"
                    >
                      <Star className="w-4 h-4 text-accent-gold" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-sephora-black group-hover:text-accent-gold transition-colors">
                    {link.title}
                  </h3>
                  <p className="text-sm text-primary-600 line-clamp-2">{link.description}</p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-primary-100">
                  <span className="text-xs font-medium text-primary-500 uppercase">
                    {link.category}
                  </span>
                  <div className="flex items-center gap-1 text-accent-gold">
                    <span className="text-xs font-semibold">Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredLinks.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-sephora-black mb-2">No tools found</h3>
          <p className="text-primary-600 mb-6">Try adjusting your search or filter</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="px-6 py-2 bg-accent-gold text-sephora-black font-semibold rounded-lg hover:shadow-md transition-all"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white rounded-lg">
            <ExternalLink className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-sephora-black mb-2">Need a custom link?</h3>
            <p className="text-sm text-primary-700 mb-3">
              Click "Add Custom Link" to add your frequently used internal tools, dashboards, or
              documentation pages.
            </p>
            <button className="px-4 py-2 bg-white hover:bg-accent-gold/10 border border-primary-200 hover:border-accent-gold text-primary-700 hover:text-sephora-black font-medium rounded-lg transition-all text-sm">
              Add Custom Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
