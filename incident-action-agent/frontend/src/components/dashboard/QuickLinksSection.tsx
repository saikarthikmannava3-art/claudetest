import { ExternalLink, Link as LinkIcon } from 'lucide-react';

interface QuickLink {
  id: string;
  name: string;
  url: string;
  category?: string;
}

interface QuickLinksSectionProps {
  links?: QuickLink[];
}

export const QuickLinksSection: React.FC<QuickLinksSectionProps> = ({ links = [] }) => {
  const defaultLinks: QuickLink[] = [
    { id: '1', name: 'GitHub', url: 'https://github.com', category: 'Dev' },
    { id: '2', name: 'Jira Board', url: 'https://jira.sephora.com', category: 'Project' },
    { id: '3', name: 'Confluence', url: 'https://confluence.sephora.com', category: 'Docs' },
    { id: '4', name: 'Figma Design', url: 'https://figma.com', category: 'Design' },
    { id: '5', name: 'Datadog', url: 'https://datadog.com', category: 'Monitoring' },
    { id: '6', name: 'Jenkins', url: 'https://jenkins.sephora.com', category: 'CI/CD' },
  ];

  const displayLinks = links.length > 0 ? links : defaultLinks;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {displayLinks.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:border-teams-purple hover:shadow-sm transition-all group"
        >
          <div className="flex items-start justify-between mb-2">
            <LinkIcon className="w-5 h-5 text-teams-purple" />
            <ExternalLink className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <h4 className="font-semibold text-sm text-gray-900 group-hover:text-teams-purple truncate">
            {link.name}
          </h4>
          {link.category && (
            <p className="text-xs text-gray-500 mt-1">{link.category}</p>
          )}
        </a>
      ))}
    </div>
  );
};
