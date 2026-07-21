import { useState, useEffect } from 'react';
import { Calendar, Plus, X, Save, AlertTriangle, Snowflake } from 'lucide-react';

interface FreezePeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  reason: string;
  created_at: string;
}

export const HolidayFreeze = () => {
  const [freezePeriods, setFreezePeriods] = useState<FreezePeriod[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newFreeze, setNewFreeze] = useState({
    name: '',
    startDate: '',
    endDate: '',
    reason: '',
  });

  // Load freeze periods from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('spa_holiday_freeze');
    if (saved) {
      setFreezePeriods(JSON.parse(saved));
    } else {
      // Default freeze periods for 2026
      const defaultPeriods: FreezePeriod[] = [
        {
          id: '1',
          name: 'Year-End Holiday Freeze',
          startDate: '2026-12-20',
          endDate: '2027-01-03',
          reason: 'Annual year-end code freeze for holidays',
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Black Friday Freeze',
          startDate: '2026-11-20',
          endDate: '2026-11-30',
          reason: 'Code freeze during Black Friday/Cyber Monday peak traffic',
          created_at: new Date().toISOString(),
        },
      ];
      setFreezePeriods(defaultPeriods);
      localStorage.setItem('spa_holiday_freeze', JSON.stringify(defaultPeriods));
    }
  }, []);

  // Save to localStorage whenever periods change
  useEffect(() => {
    if (freezePeriods.length > 0) {
      localStorage.setItem('spa_holiday_freeze', JSON.stringify(freezePeriods));
    }
  }, [freezePeriods]);

  const handleCreateFreeze = () => {
    if (!newFreeze.name || !newFreeze.startDate || !newFreeze.endDate) return;

    const freeze: FreezePeriod = {
      id: Date.now().toString(),
      name: newFreeze.name,
      startDate: newFreeze.startDate,
      endDate: newFreeze.endDate,
      reason: newFreeze.reason,
      created_at: new Date().toISOString(),
    };

    setFreezePeriods([freeze, ...freezePeriods]);
    setNewFreeze({ name: '', startDate: '', endDate: '', reason: '' });
    setIsCreating(false);
  };

  const handleDeleteFreeze = (id: string) => {
    if (confirm('Delete this freeze period?')) {
      setFreezePeriods(freezePeriods.filter((f) => f.id !== id));
    }
  };

  const calculateDays = (start: string, end: string): number => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const isActive = (start: string, end: string): boolean => {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);
    return now >= startDate && now <= endDate;
  };

  const isUpcoming = (start: string): boolean => {
    const now = new Date();
    const startDate = new Date(start);
    return startDate > now;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Snowflake className="w-8 h-8 text-teams-purple" />
            Holiday Freeze Periods
          </h1>
          <p className="text-gray-600">
            Manage code freeze periods during holidays and peak seasons • {freezePeriods.length} periods
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-6 py-3 bg-teams-purple hover:bg-teams-dark-purple text-white font-semibold rounded-lg transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Freeze Period
        </button>
      </div>

      {/* Create Freeze Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add Freeze Period</h2>
              <button
                onClick={() => setIsCreating(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Freeze Period Name
                </label>
                <input
                  type="text"
                  value={newFreeze.name}
                  onChange={(e) => setNewFreeze({ ...newFreeze, name: e.target.value })}
                  placeholder="e.g., Year-End Holiday Freeze"
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none transition-colors"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={newFreeze.startDate}
                    onChange={(e) => setNewFreeze({ ...newFreeze, startDate: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={newFreeze.endDate}
                    onChange={(e) => setNewFreeze({ ...newFreeze, endDate: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason
                </label>
                <textarea
                  value={newFreeze.reason}
                  onChange={(e) => setNewFreeze({ ...newFreeze, reason: e.target.value })}
                  placeholder="Why is this freeze period needed?"
                  rows={3}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateFreeze}
                  className="flex-1 px-6 py-3 bg-teams-purple text-white font-semibold rounded-lg hover:bg-teams-dark-purple transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Freeze Period
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Freeze Periods List */}
      <div className="space-y-4">
        {freezePeriods.map((freeze) => {
          const days = calculateDays(freeze.startDate, freeze.endDate);
          const active = isActive(freeze.startDate, freeze.endDate);
          const upcoming = isUpcoming(freeze.startDate);

          return (
            <div
              key={freeze.id}
              className={`bg-white border-2 rounded-2xl p-6 transition-all ${
                active
                  ? 'border-red-500 bg-red-50'
                  : upcoming
                  ? 'border-teams-purple bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    {active ? (
                      <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        ACTIVE FREEZE
                      </span>
                    ) : upcoming ? (
                      <span className="px-3 py-1 bg-teams-purple text-white text-xs font-bold rounded-full flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        UPCOMING
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-gray-500 text-white text-xs font-bold rounded-full">
                        PAST
                      </span>
                    )}
                    <h3 className="text-xl font-bold text-gray-900">{freeze.name}</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Start Date</p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(freeze.startDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">End Date</p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(freeze.endDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Duration</p>
                      <p className="text-sm font-medium text-gray-900">{days} days</p>
                    </div>
                  </div>

                  {freeze.reason && (
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <p className="text-sm text-gray-700">{freeze.reason}</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleDeleteFreeze(freeze.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors ml-4"
                >
                  <X className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {freezePeriods.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Snowflake className="w-8 h-8 text-teams-purple" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No freeze periods</h3>
          <p className="text-gray-600 mb-6">Add freeze periods to manage deployments during holidays</p>
          <button
            onClick={() => setIsCreating(true)}
            className="px-6 py-3 bg-teams-purple text-white font-semibold rounded-lg hover:bg-teams-dark-purple transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Freeze Period
          </button>
        </div>
      )}
    </div>
  );
};
