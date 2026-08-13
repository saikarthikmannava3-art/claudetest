import { useState, useEffect, useCallback } from 'react';
import { CheckSquare, Square, Plus, Trash2, Clock, Loader2, X } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/appStore';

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

interface NewTaskForm {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  due_date: string;
}

const emptyForm: NewTaskForm = { title: '', description: '', priority: 'medium', due_date: '' };

export const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<NewTaskForm>(emptyForm);
  const addToast = useAppStore((s) => s.addToast);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get<Task[]>('/tasks');
      setTasks(data);
    } catch {
      addToast({ type: 'error', message: 'Failed to load tasks' });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const toggleTask = async (task: Task) => {
    const prev = [...tasks];
    const updated = { ...task, completed: !task.completed };
    setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
    try {
      await api.patch(`/tasks/${task.id}`, { completed: !task.completed });
      addToast({ type: 'success', message: updated.completed ? 'Task completed' : 'Task reopened' });
    } catch {
      setTasks(prev);
      addToast({ type: 'error', message: 'Failed to update task' });
    }
  };

  const deleteTask = async (id: string) => {
    const prev = [...tasks];
    setTasks(tasks.filter((t) => t.id !== id));
    try {
      await api.delete(`/tasks/${id}`);
      addToast({ type: 'success', message: 'Task deleted' });
    } catch {
      setTasks(prev);
      addToast({ type: 'error', message: 'Failed to delete task' });
    }
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        priority: form.priority,
      };
      if (form.due_date) {
        payload.due_date = new Date(form.due_date).toISOString();
      }
      const { data } = await api.post<Task>('/tasks', payload);
      setTasks((prev) => [data, ...prev]);
      setForm(emptyForm);
      setShowModal(false);
      addToast({ type: 'success', message: 'Task created' });
    } catch {
      addToast({ type: 'error', message: 'Failed to create task' });
    } finally {
      setSubmitting(false);
    }
  };

  const incompleteTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const priorityColors = {
    high: 'bg-status-error/10 text-status-error border-status-error',
    medium: 'bg-status-warning/10 text-status-warning border-status-warning',
    low: 'bg-status-info/10 text-status-info border-status-info',
  };

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-accent-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">Tasks & Todos</h1>
          <p className="text-primary-600">
            {incompleteTasks.length} active task{incompleteTasks.length !== 1 ? 's' : ''}
          </p>
        </div>

        <button onClick={() => setShowModal(true)} className="btn-gold flex items-center space-x-2">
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
                  onClick={() => toggleTask(task)}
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
                        View in Jira
                      </a>
                    )}
                  </div>
                </div>

                <button onClick={() => deleteTask(task.id)} className="p-1.5 hover:bg-status-error/10 rounded-md">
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
                    onClick={() => toggleTask(task)}
                    className="mt-1 flex-shrink-0"
                  >
                    <CheckSquare className="w-5 h-5 text-status-success" />
                  </button>

                  <div className="flex-1">
                    <h3 className="text-base font-medium text-primary-600 line-through">
                      {task.title}
                    </h3>
                  </div>

                  <button onClick={() => deleteTask(task.id)} className="p-1.5 hover:bg-status-error/10 rounded-md">
                    <Trash2 className="w-4 h-4 text-status-error" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-sephora-black">New Task</h2>
              <button onClick={() => { setShowModal(false); setForm(emptyForm); }} className="p-1 hover:bg-primary-100 rounded">
                <X className="w-5 h-5 text-primary-500" />
              </button>
            </div>

            <form onSubmit={createTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-sephora-black mb-1">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold text-sm"
                  placeholder="Task title"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-sephora-black mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold text-sm"
                  placeholder="Optional description"
                  rows={3}
                />
              </div>

              <div className="flex space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-sephora-black mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as NewTaskForm['priority'] })}
                    className="w-full px-3 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-sephora-black mb-1">Due Date</label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    className="w-full px-3 py-2 border border-primary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-gold text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setForm(emptyForm); }}
                  className="px-4 py-2 text-sm font-medium text-primary-600 hover:bg-primary-100 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !form.title.trim()}
                  className="btn-gold flex items-center space-x-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Creating...' : 'Create Task'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
