import { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  Clock,
  User,
  Plane,
  Briefcase,
  Heart,
  AlertCircle,
  Filter,
} from 'lucide-react';

interface LeaveRequest {
  id: string;
  type: 'vacation' | 'sick' | 'personal' | 'holiday';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

const leaveTypeConfig = {
  vacation: { icon: Plane, label: 'Vacation', color: 'blue', gradient: 'from-blue-500 to-blue-600' },
  sick: { icon: Heart, label: 'Sick Leave', color: 'red', gradient: 'from-red-500 to-red-600' },
  personal: { icon: User, label: 'Personal', color: 'purple', gradient: 'from-purple-500 to-purple-600' },
  holiday: { icon: Briefcase, label: 'Company Holiday', color: 'green', gradient: 'from-green-500 to-green-600' },
};

const companyHolidays2026 = [
  { date: '2026-01-01', name: "New Year's Day" },
  { date: '2026-01-19', name: 'Martin Luther King Jr. Day' },
  { date: '2026-02-16', name: "Presidents' Day" },
  { date: '2026-05-25', name: 'Memorial Day' },
  { date: '2026-07-03', name: 'Independence Day (Observed)' },
  { date: '2026-09-07', name: 'Labor Day' },
  { date: '2026-11-26', name: 'Thanksgiving' },
  { date: '2026-11-27', name: 'Day After Thanksgiving' },
  { date: '2026-12-25', name: 'Christmas Day' },
  { date: '2026-12-31', name: "New Year's Eve" },
];

export const LeaveCalendar = () => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingLeave, setEditingLeave] = useState<LeaveRequest | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [newLeave, setNewLeave] = useState({
    type: 'vacation' as LeaveRequest['type'],
    startDate: '',
    endDate: '',
    reason: '',
  });

  // Calculate leave balance
  const totalVacationDays = 20; // Annual allocation
  const usedVacationDays = leaveRequests
    .filter(l => l.type === 'vacation' && l.status === 'approved')
    .reduce((sum, l) => sum + l.days, 0);
  const remainingVacationDays = totalVacationDays - usedVacationDays;

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('spa_leave_requests');
    if (saved) {
      setLeaveRequests(JSON.parse(saved));
    } else {
      // Add company holidays
      const holidays: LeaveRequest[] = companyHolidays2026.map((h, idx) => ({
        id: `holiday-${idx}`,
        type: 'holiday',
        startDate: h.date,
        endDate: h.date,
        days: 1,
        reason: h.name,
        status: 'approved' as const,
        created_at: new Date().toISOString(),
      }));
      setLeaveRequests(holidays);
      localStorage.setItem('spa_leave_requests', JSON.stringify(holidays));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (leaveRequests.length > 0) {
      localStorage.setItem('spa_leave_requests', JSON.stringify(leaveRequests));
    }
  }, [leaveRequests]);

  const calculateDays = (start: string, end: string): number => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleCreateLeave = () => {
    if (!newLeave.startDate || !newLeave.endDate) return;

    const days = calculateDays(newLeave.startDate, newLeave.endDate);
    const leave: LeaveRequest = {
      id: Date.now().toString(),
      type: newLeave.type,
      startDate: newLeave.startDate,
      endDate: newLeave.endDate,
      days,
      reason: newLeave.reason,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    setLeaveRequests([leave, ...leaveRequests]);
    setNewLeave({ type: 'vacation', startDate: '', endDate: '', reason: '' });
    setIsCreating(false);
  };

  const handleUpdateStatus = (id: string, status: LeaveRequest['status']) => {
    setLeaveRequests(leaveRequests.map(l =>
      l.id === id ? { ...l, status } : l
    ));
  };

  const handleDeleteLeave = (id: string) => {
    if (confirm('Delete this leave request?')) {
      setLeaveRequests(leaveRequests.filter(l => l.id !== id));
    }
  };

  const filteredLeaves = leaveRequests.filter(l =>
    filterStatus === 'all' || l.status === filterStatus
  );

  const upcomingLeaves = leaveRequests
    .filter(l => new Date(l.startDate) >= new Date() && l.status === 'approved')
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 5);

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">Leave Calendar</h1>
          <p className="text-primary-600">Manage your time off and view company holidays</p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Request Leave
        </button>
      </div>

      {/* Leave Balance */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-primary-600">Total Vacation</p>
              <p className="text-2xl font-bold text-sephora-black">{totalVacationDays}</p>
            </div>
          </div>
          <p className="text-xs text-primary-500">Annual allocation</p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-primary-600">Remaining</p>
              <p className="text-2xl font-bold text-green-600">{remainingVacationDays}</p>
            </div>
          </div>
          <p className="text-xs text-primary-500">Days available</p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-primary-600">Used</p>
              <p className="text-2xl font-bold text-orange-600">{usedVacationDays}</p>
            </div>
          </div>
          <p className="text-xs text-primary-500">Days taken</p>
        </div>

        <div className="bg-white border border-primary-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Briefcase className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-primary-600">Holidays</p>
              <p className="text-2xl font-bold text-purple-600">{companyHolidays2026.length}</p>
            </div>
          </div>
          <p className="text-xs text-primary-500">Company holidays 2026</p>
        </div>
      </div>

      {/* Upcoming Leaves */}
      {upcomingLeaves.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-sephora-black mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            Upcoming Time Off
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {upcomingLeaves.map((leave) => {
              const config = leaveTypeConfig[leave.type];
              const Icon = config.icon;
              return (
                <div key={leave.id} className="bg-white rounded-lg p-4 border border-primary-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 bg-gradient-to-br ${config.gradient} rounded-lg`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sephora-black text-sm">{leave.reason}</p>
                      <p className="text-xs text-primary-600">
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-primary-500">{leave.days} day{leave.days !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium capitalize transition-all ${
              filterStatus === status
                ? 'bg-accent-gold text-sephora-black'
                : 'bg-white text-primary-700 hover:bg-primary-50 border border-primary-200'
            }`}
          >
            {status} ({leaveRequests.filter(l => status === 'all' || l.status === status).length})
          </button>
        ))}
      </div>

      {/* Leave Requests Grid */}
      <div className="grid gap-4">
        {filteredLeaves.map((leave) => {
          const config = leaveTypeConfig[leave.type];
          const Icon = config.icon;

          return (
            <div
              key={leave.id}
              className={`bg-white border rounded-xl p-6 transition-all ${
                leave.status === 'approved'
                  ? 'border-green-200 bg-green-50/30'
                  : leave.status === 'rejected'
                  ? 'border-red-200 bg-red-50/30'
                  : 'border-primary-200 hover:border-accent-gold'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`p-4 bg-gradient-to-br ${config.gradient} rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-sephora-black mb-1">{leave.reason || config.label}</h3>
                      <p className="text-sm text-primary-600">
                        {new Date(leave.startDate).toLocaleDateString()} → {new Date(leave.endDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Status Badge */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          leave.status === 'approved'
                            ? 'bg-green-100 text-green-700'
                            : leave.status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {leave.status}
                      </span>

                      {/* Type Badge */}
                      <span className={`px-3 py-1 bg-${config.color}-100 text-${config.color}-700 rounded-full text-xs font-medium`}>
                        {config.label}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-primary-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {leave.days} day{leave.days !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Requested {new Date(leave.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Actions */}
                    {leave.type !== 'holiday' && (
                      <div className="flex items-center gap-2">
                        {leave.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(leave.id, 'approved')}
                              className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                              title="Approve"
                            >
                              <Check className="w-4 h-4 text-green-600" />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(leave.id, 'rejected')}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="Reject"
                            >
                              <X className="w-4 h-4 text-red-600" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDeleteLeave(leave.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredLeaves.length === 0 && (
        <div className="text-center py-16 bg-white border border-primary-200 rounded-xl">
          <Calendar className="w-16 h-16 text-primary-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-sephora-black mb-2">No leave requests</h3>
          <p className="text-primary-600 mb-6">
            {filterStatus === 'all' ? 'Request your first leave' : `No ${filterStatus} requests`}
          </p>
          <button
            onClick={() => setIsCreating(true)}
            className="px-6 py-3 bg-accent-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Request Leave
          </button>
        </div>
      )}

      {/* Create Leave Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-sephora-black mb-6">Request Leave</h2>

            <div className="space-y-4">
              {/* Leave Type */}
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Leave Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['vacation', 'sick', 'personal'] as const).map((type) => {
                    const config = leaveTypeConfig[type];
                    const Icon = config.icon;
                    return (
                      <button
                        key={type}
                        onClick={() => setNewLeave({ ...newLeave, type })}
                        className={`p-4 border-2 rounded-xl transition-all flex items-center gap-3 ${
                          newLeave.type === type
                            ? 'border-accent-gold bg-accent-gold/10'
                            : 'border-primary-200 hover:border-primary-300'
                        }`}
                      >
                        <div className={`p-2 bg-gradient-to-br ${config.gradient} rounded-lg`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-semibold text-sephora-black">{config.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dates */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                  />
                </div>
              </div>

              {/* Duration Preview */}
              {newLeave.startDate && newLeave.endDate && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-sm text-blue-700">
                    Duration: <strong>{calculateDays(newLeave.startDate, newLeave.endDate)} days</strong>
                  </p>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Reason (Optional)</label>
                <textarea
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                  placeholder="Brief description..."
                  rows={3}
                  className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateLeave}
                  className="flex-1 px-6 py-3 bg-sephora-black text-white font-semibold rounded-xl hover:bg-primary-800 transition-all"
                >
                  Submit Request
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="px-6 py-3 bg-white border border-primary-200 text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
