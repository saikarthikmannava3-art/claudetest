import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

interface PriorityAction {
  id: string;
  title: string;
  type: 'bug' | 'task' | 'story';
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: string;
  assignee: string;
  dueDate?: string;
}

interface PriorityActionsSectionProps {
  actions?: PriorityAction[];
  loading?: boolean;
}

export const PriorityActionsSection: React.FC<PriorityActionsSectionProps> = ({
  actions = [],
  loading = false,
}) => {
  const defaultActions: PriorityAction[] = [
    {
      id: 'PDE-1317',
      title: 'Fix payment gateway timeout',
      type: 'bug',
      priority: 'critical',
      status: 'In Progress',
      assignee: 'You',
      dueDate: 'Today',
    },
    {
      id: 'PDE-1318',
      title: 'Implement OAuth 2.0 authentication',
      type: 'story',
      priority: 'high',
      status: 'To Do',
      assignee: 'You',
      dueDate: 'Tomorrow',
    },
    {
      id: 'PDE-1319',
      title: 'Update API documentation',
      type: 'task',
      priority: 'medium',
      status: 'In Review',
      assignee: 'Team',
      dueDate: 'This week',
    },
  ];

  const displayActions = actions.length > 0 ? actions : defaultActions;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-700 border-green-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'task': return <CheckCircle2 className="w-4 h-4 text-blue-600" />;
      case 'story': return <Clock className="w-4 h-4 text-purple-600" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-gray-100 rounded-lg h-16 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {displayActions.map((action) => (
        <div
          key={action.id}
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:border-teams-purple hover:shadow-sm transition-all group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1">
              <div className="mt-0.5">{getTypeIcon(action.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-gray-500">{action.id}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getPriorityColor(action.priority)}`}>
                    {action.priority}
                  </span>
                </div>
                <h4 className="font-semibold text-sm text-gray-900 group-hover:text-teams-purple mb-1">
                  {action.title}
                </h4>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{action.status}</span>
                  <span>•</span>
                  <span>{action.assignee}</span>
                  {action.dueDate && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {action.dueDate}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
