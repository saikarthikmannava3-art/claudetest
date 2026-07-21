import { Github, ExternalLink, Star, GitBranch } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EngineeringResourcesSectionProps {
  githubRepos?: any[];
  loadingGithub?: boolean;
  githubError?: string | null;
}

export const EngineeringResourcesSection: React.FC<EngineeringResourcesSectionProps> = ({
  githubRepos = [],
  loadingGithub = false,
  githubError = null,
}) => {
  const engineeringTools = [
    { name: 'GitHub', icon: Github, href: 'https://github.com', color: 'text-gray-900' },
    { name: 'Jira', icon: ExternalLink, href: 'https://jira.sephora.com', color: 'text-blue-600' },
    { name: 'Confluence', icon: ExternalLink, href: 'https://confluence.sephora.com', color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-6">
      {/* GitHub Repos */}
      {githubError ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Github className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-900 mb-1">Configure GitHub</p>
              <p className="text-xs text-red-700 mb-2">{githubError}</p>
              <Link to="/config" className="text-xs font-semibold text-red-600 hover:underline">
                Add GitHub Token →
              </Link>
            </div>
          </div>
        </div>
      ) : loadingGithub ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-20 animate-pulse" />
          ))}
        </div>
      ) : githubRepos.length > 0 ? (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
            <Github className="w-4 h-4" />
            Your Repositories
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {githubRepos.slice(0, 3).map((repo: any) => (
              <a
                key={repo.name}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-50 border border-gray-200 rounded-lg p-3 hover:border-teams-purple hover:shadow-sm transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-semibold text-sm text-gray-900 group-hover:text-teams-purple truncate">
                    {repo.name}
                  </h5>
                  <ExternalLink className="w-3 h-3 text-gray-400 flex-shrink-0" />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    {repo.stargazers_count}
                  </div>
                  <div className="flex items-center gap-1">
                    <GitBranch className="w-3 h-3" />
                    {repo.open_issues_count}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : null}

      {/* Engineering Tools */}
      <div>
        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Quick Tools</h4>
        <div className="grid grid-cols-3 gap-3">
          {engineeringTools.map((tool) => (
            <a
              key={tool.name}
              href={tool.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:border-teams-purple hover:shadow-sm transition-all group"
            >
              <tool.icon className={`w-6 h-6 ${tool.color} mb-2`} />
              <p className="text-sm font-medium text-gray-900 group-hover:text-teams-purple">
                {tool.name}
              </p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
