import { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, Clock } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  jira_link?: string;
  created_at: string;
}

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Review SonarQube quality gates',
    description: 'Check all services meet minimum coverage requirements',
    completed: false,
    priority: 'high',
    due_date: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    jira_link: 'https://jira.sephora.com/browse/TASK-123',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Update incident runbooks',
    description: 'Add new procedures for API Gateway incidents',
    completed: false,
    priority: 'medium',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Review last week\'s incidents',
    completed: true,
    priority: 'medium',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
];

export const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);

  const toggleTask = (id: string) => {
    setTasks(tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const incompleteTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const priorityColors = {
    high: 'bg-status-error/10 text-status-error border-status-error',
    medium: 'bg-status-warning/10 text-status-warning border-status-warning',
    low: 'bg-status-info/10 text-status-info border-status-info',
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">Tasks & Todos</h1>
          <p className="text-primary-600">
            {incompleteTasks.length} active task{incompleteTasks.length !== 1 ? 's' : ''}
          </p>
        </div>

        <button className="btn-gold flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Active Tasks */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-sephora-black mb-4">To Do</h2>
        <div className="space-y-3">
          {incompleteTasks.map((task) => (
            <div key={task.id} className="card p-4 hover:shadow-md transition-all">
              <div className="flex items-start space-x-4">
                <button
                  onClick={() => toggleTask(task.id)}
                  className="mt-1 flex-shrink-0"
                >
                  <Square className="w-5 h-5 text-primary-400 hover:text-accent-gold transition-colors" />
                </button>

                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-base font-semibold text-sephora-black">
                      {task.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded border ${priorityColors[task.priority]}`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-sm text-primary-600 mb-2">{task.description}</p>
                  )}

                  <div className="flex items-center space-x-4 text-xs text-primary-500">
                    {task.due_date && (
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Due {new Date(task.due_date).toLocaleDateString()}</span>
                      </div>
                    )}

                    {task.jira_link && (
                      <a
                        href={task.jira_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent-gold hover:underline"
                      >
                        View in Jira →
                      </a>
                    )}
                  </div>
                </div>

                <button className="p-1.5 hover:bg-status-error/10 rounded-md">
                  <Trash2 className="w-4 h-4 text-status-error" />
                </button>
              </div>
            </div>
          ))}

          {incompleteTasks.length === 0 && (
            <div className="text-center py-8 text-primary-600">
              <CheckSquare className="w-12 h-12 text-primary-300 mx-auto mb-2" />
              <p>All done! No pending tasks.</p>
            </div>
          )}
        </div>
      </div>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-sephora-black mb-4">
            Completed ({completedTasks.length})
          </h2>
          <div className="space-y-2">
            {completedTasks.map((task) => (
              <div key={task.id} className="card p-4 opacity-60 hover:opacity-100 transition-opacity">
                <div className="flex items-start space-x-4">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="mt-1 flex-shrink-0"
                  >
                    <CheckSquare className="w-5 h-5 text-status-success" />
                  </button>

                  <div className="flex-1">
                    <h3 className="text-base font-medium text-primary-600 line-through">
                      {task.title}
                    </h3>
                  </div>

                  <button className="p-1.5 hover:bg-status-error/10 rounded-md">
                    <Trash2 className="w-4 h-4 text-status-error" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
