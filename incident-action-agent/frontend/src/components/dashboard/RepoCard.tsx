import { useState } from 'react';
import { Github, Star, GitBranch, Code, FileText, AlertTriangle, ExternalLink, ChevronDown, ChevronUp, Pin, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RepoCardProps {
  repo: any;
  isPinned?: boolean;
  onPin?: () => void;
}

export const RepoCard: React.FC<RepoCardProps> = ({ repo, isPinned = false, onPin }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleViewCode = () => {
    window.open(repo.html_url || repo.url, '_blank');
  };

  const handleViewReadme = () => {
    window.open(`${repo.html_url || repo.url}#readme`, '_blank');
  };

  const handleViewLogs = () => {
    window.open(`${repo.html_url || repo.url}/actions`, '_blank');
  };

  const handleCreateJiraAlert = () => {
    // Navigate to Jira with pre-filled alert
    window.open(`/jira?repo=${repo.name}&action=create-alert`, '_blank');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all"
    >
      {/* Header */}
      <div
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3 flex-1">
          <div className="p-2 bg-gray-900 rounded-lg">
            <Github className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 text-sm">{repo.name}</h4>
            <p className="text-xs text-gray-500 truncate">{repo.description || 'No description'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats */}
          <div className="flex items-center gap-3 text-xs text-gray-600 mr-2">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3" />
              {repo.stargazers_count || repo.stars || 0}
            </div>
            <div className="flex items-center gap-1">
              <GitBranch className="w-3 h-3" />
              {repo.open_issues_count || repo.open_issues || 0}
            </div>
          </div>

          {/* Pin button */}
          {onPin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPin();
              }}
              className={`p-1.5 rounded-lg transition-all ${
                isPinned
                  ? 'bg-teams-purple/10 text-teams-purple'
                  : 'text-gray-400 hover:text-teams-purple hover:bg-gray-100'
              }`}
              title={isPinned ? 'Unpin' : 'Pin to Personal'}
            >
              <Pin className={`w-4 h-4 transition-transform ${isPinned ? 'rotate-45' : ''}`} />
            </button>
          )}

          {/* Expand icon */}
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>

      {/* Expanded Actions */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-gray-100 bg-gray-50"
          >
            <div className="p-4 grid grid-cols-2 gap-2">
              {/* View Code */}
              <button
                onClick={handleViewCode}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-teams-purple hover:bg-teams-purple/5 transition-all text-sm font-medium text-gray-700 hover:text-teams-purple"
              >
                <Code className="w-4 h-4" />
                View Code
                <ExternalLink className="w-3 h-3 ml-auto" />
              </button>

              {/* View README */}
              <button
                onClick={handleViewReadme}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-sm font-medium text-gray-700 hover:text-blue-600"
              >
                <FileText className="w-4 h-4" />
                README
                <ExternalLink className="w-3 h-3 ml-auto" />
              </button>

              {/* View Logs/Actions */}
              <button
                onClick={handleViewLogs}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all text-sm font-medium text-gray-700 hover:text-green-600"
              >
                <Activity className="w-4 h-4" />
                Logs/Actions
                <ExternalLink className="w-3 h-3 ml-auto" />
              </button>

              {/* Create Jira Alert */}
              <button
                onClick={handleCreateJiraAlert}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-all text-sm font-medium text-gray-700 hover:text-orange-600"
              >
                <AlertTriangle className="w-4 h-4" />
                Create Alert
              </button>
            </div>

            {/* Language badge */}
            {repo.language && (
              <div className="px-4 pb-3">
                <span className="inline-block px-2 py-1 bg-teams-purple/10 text-teams-purple text-xs font-semibold rounded">
                  {repo.language}
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
