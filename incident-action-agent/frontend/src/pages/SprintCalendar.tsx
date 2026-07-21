import { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Bell,
  AlertTriangle,
  Rocket,
  Snowflake,
  ShoppingBag,
  Lock,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Filter,
  Download,
} from 'lucide-react';

interface Sprint {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  deployDate: string;
  duration: string;
  notes: string[];
  type: 'normal' | 'short' | 'combined' | 'stability' | 'holiday-freeze';
  promoWindow?: { start: string; end: string; name: string };
  isCurrentSprint?: boolean;
}

const sprints2026: Sprint[] = [
  {
    id: '2026.1',
    name: '2026.1',
    startDate: '2025-12-24',
    endDate: '2026-01-06',
    deployDate: '2026-01-14',
    duration: '1 week',
    notes: ['Holiday shutdown week: 12/25 to 1/1', 'Deployment after shutdown: 1/13'],
    type: 'short',
  },
  {
    id: '2026.2',
    name: '2026.2',
    startDate: '2026-01-07',
    endDate: '2026-01-20',
    deployDate: '2026-01-28',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.3',
    name: '2026.3',
    startDate: '2026-01-21',
    endDate: '2026-02-03',
    deployDate: '2026-02-11',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.4',
    name: '2026.4',
    startDate: '2026-02-04',
    endDate: '2026-02-17',
    deployDate: '2026-02-25',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.5',
    name: '2026.5',
    startDate: '2026-02-18',
    endDate: '2026-03-03',
    deployDate: '2026-03-11',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.6',
    name: '2026.6',
    startDate: '2026-03-04',
    endDate: '2026-03-17',
    deployDate: '2026-03-25',
    duration: '2 weeks',
    notes: ['Updated on 3/9 for a controlled release date of 3/25'],
    type: 'normal',
  },
  {
    id: '2026.7',
    name: '2026.7',
    startDate: '2026-03-18',
    endDate: '2026-03-31',
    deployDate: '2026-04-22',
    duration: '2 weeks',
    notes: ['Combined with 2026.8', 'Both sprints release together on 4/22'],
    type: 'combined',
    promoWindow: { start: '2026-04-10', end: '2026-04-20', name: 'Spring Promo' },
  },
  {
    id: '2026.8',
    name: '2026.8',
    startDate: '2026-04-01',
    endDate: '2026-04-14',
    deployDate: '2026-04-22',
    duration: '2 weeks',
    notes: ['Combined with 2026.7', 'Both sprints release together on 4/22'],
    type: 'combined',
    promoWindow: { start: '2026-04-10', end: '2026-04-20', name: 'Spring Promo' },
  },
  {
    id: '2026.9',
    name: '2026.9',
    startDate: '2026-04-15',
    endDate: '2026-04-28',
    deployDate: '2026-05-06',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.10',
    name: '2026.10',
    startDate: '2026-04-29',
    endDate: '2026-05-12',
    deployDate: '2026-05-20',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.11',
    name: '2026.11',
    startDate: '2026-05-13',
    endDate: '2026-05-26',
    deployDate: '2026-06-03',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.12',
    name: '2026.12',
    startDate: '2026-05-27',
    endDate: '2026-06-09',
    deployDate: '2026-06-11',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.13',
    name: '2026.13',
    startDate: '2026-06-10',
    endDate: '2026-06-23',
    deployDate: '2026-07-01',
    duration: '2 weeks',
    notes: ['Engineering to confirm if release shifts from 7/1 to 7/8', 'Shutdown week is optional'],
    type: 'normal',
  },
  {
    id: '2026.14',
    name: '2026.14',
    startDate: '2026-06-24',
    endDate: '2026-07-07',
    deployDate: '2026-07-15',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.15',
    name: '2026.15',
    startDate: '2026-07-08',
    endDate: '2026-07-21',
    deployDate: '2026-07-29',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.16',
    name: '2026.16',
    startDate: '2026-07-22',
    endDate: '2026-08-04',
    deployDate: '2026-08-12',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.17',
    name: '2026.17',
    startDate: '2026-08-05',
    endDate: '2026-08-18',
    deployDate: '2026-08-26',
    duration: '2 weeks',
    notes: [],
    type: 'normal',
  },
  {
    id: '2026.18',
    name: '2026.18',
    startDate: '2026-08-19',
    endDate: '2026-09-01',
    deployDate: '2026-09-09',
    duration: '2 weeks',
    notes: ['Normal release'],
    type: 'normal',
  },
  {
    id: '2026.19',
    name: '2026.19',
    startDate: '2026-09-02',
    endDate: '2026-09-15',
    deployDate: '2026-09-23',
    duration: '2 weeks',
    notes: ['Last feature release', 'No business PO / top 10'],
    type: 'normal',
  },
  {
    id: '2026.20',
    name: '2026.20',
    startDate: '2026-09-16',
    endDate: '2026-09-29',
    deployDate: '2026-10-07',
    duration: '2 weeks',
    notes: ['Holiday readiness only', 'Last holiday readiness sprint', 'Stability release - no features'],
    type: 'stability',
  },
  {
    id: '2026.21',
    name: '2026.21',
    startDate: '2026-09-30',
    endDate: '2026-10-13',
    deployDate: '',
    duration: '2 weeks',
    notes: ['Holiday freeze period begins', 'No releases'],
    type: 'holiday-freeze',
  },
  {
    id: '2026.22',
    name: '2026.22',
    startDate: '2026-10-14',
    endDate: '2026-10-27',
    deployDate: '',
    duration: '2 weeks',
    notes: ['Holiday freeze period', 'No releases'],
    type: 'holiday-freeze',
  },
  {
    id: '2026.23',
    name: '2026.23',
    startDate: '2026-10-28',
    endDate: '2026-11-10',
    deployDate: '',
    duration: '2 weeks',
    notes: ['Holiday freeze period', 'No releases'],
    type: 'holiday-freeze',
  },
  {
    id: '2026.24',
    name: '2026.24',
    startDate: '2026-11-11',
    endDate: '2026-11-24',
    deployDate: '',
    duration: '2 weeks',
    notes: ['Holiday freeze period', 'No releases'],
    type: 'holiday-freeze',
  },
  {
    id: '2026.25',
    name: '2026.25',
    startDate: '2026-11-25',
    endDate: '2026-12-08',
    deployDate: '',
    duration: '2 weeks',
    notes: ['Holiday freeze period', 'No releases'],
    type: 'holiday-freeze',
  },
  {
    id: '2026.26',
    name: '2026.26',
    startDate: '2026-12-09',
    endDate: '2026-12-22',
    deployDate: '',
    duration: '2 weeks',
    notes: ['Holiday freeze period', 'Last sprint before shutdown'],
    type: 'holiday-freeze',
  },
  {
    id: '2027.1',
    name: '2027.1',
    startDate: '2026-12-23',
    endDate: '2027-01-05',
    deployDate: '2027-01-13',
    duration: '1 week',
    notes: ['Holiday shutdown week: 12/25 to 1/1', 'Deployment after shutdown: 1/13/2027'],
    type: 'short',
  },
];

interface Reminder {
  id: string;
  sprintId: string;
  type: 'planning' | 'code-freeze' | 'deployment' | 'holiday' | 'promo';
  title: string;
  description: string;
  date: string;
  daysUntil: number;
  priority: 'high' | 'medium' | 'low';
  icon: any;
  color: string;
}

export const SprintCalendar = () => {
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'current' | 'upcoming' | 'freeze' | 'leave'>('all');

  const today = new Date();

  // Calculate current sprint
  const currentSprint = useMemo(() => {
    return sprints2026.find((sprint) => {
      const start = new Date(sprint.startDate);
      const end = new Date(sprint.endDate);
      return today >= start && today <= end;
    });
  }, []);

  // Generate reminders
  const reminders = useMemo((): Reminder[] => {
    const allReminders: Reminder[] = [];

    sprints2026.forEach((sprint) => {
      const startDate = new Date(sprint.startDate);
      const deployDate = sprint.deployDate ? new Date(sprint.deployDate) : null;

      // Days until events
      const daysUntilStart = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const daysUntilDeploy = deployDate
        ? Math.ceil((deployDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        : null;

      // Sprint Planning Reminder (3 days before sprint start)
      if (daysUntilStart > 0 && daysUntilStart <= 5) {
        allReminders.push({
          id: `${sprint.id}-planning`,
          sprintId: sprint.id,
          type: 'planning',
          title: `Sprint ${sprint.name} Planning`,
          description: `Sprint planning session starts in ${daysUntilStart} days`,
          date: sprint.startDate,
          daysUntil: daysUntilStart,
          priority: daysUntilStart <= 2 ? 'high' : 'medium',
          icon: Calendar,
          color: 'blue-500',
        });
      }

      // Code Freeze Reminder (2 days before deploy)
      if (deployDate && daysUntilDeploy !== null && daysUntilDeploy > 0 && daysUntilDeploy <= 4) {
        allReminders.push({
          id: `${sprint.id}-freeze`,
          sprintId: sprint.id,
          type: 'code-freeze',
          title: `Code Freeze for ${sprint.name}`,
          description: `Code freeze begins in ${daysUntilDeploy} days before deployment`,
          date: sprint.deployDate,
          daysUntil: daysUntilDeploy,
          priority: daysUntilDeploy <= 2 ? 'high' : 'medium',
          icon: Lock,
          color: 'orange-500',
        });
      }

      // Deployment Reminder
      if (deployDate && daysUntilDeploy !== null && daysUntilDeploy >= 0 && daysUntilDeploy <= 2) {
        allReminders.push({
          id: `${sprint.id}-deploy`,
          sprintId: sprint.id,
          type: 'deployment',
          title: `Deployment Day: ${sprint.name}`,
          description: daysUntilDeploy === 0 ? 'Deployment today!' : `Deployment in ${daysUntilDeploy} days`,
          date: sprint.deployDate,
          daysUntil: daysUntilDeploy,
          priority: 'high',
          icon: Rocket,
          color: 'green-500',
        });
      }

      // Holiday Freeze Warning
      if (sprint.type === 'holiday-freeze' && daysUntilStart > 0 && daysUntilStart <= 14) {
        allReminders.push({
          id: `${sprint.id}-holiday`,
          sprintId: sprint.id,
          type: 'holiday',
          title: 'Holiday Freeze Period',
          description: `No releases during ${sprint.name} (starts in ${daysUntilStart} days)`,
          date: sprint.startDate,
          daysUntil: daysUntilStart,
          priority: 'high',
          icon: Snowflake,
          color: 'red-500',
        });
      }

      // Promo Window Warning
      if (sprint.promoWindow) {
        const promoStart = new Date(sprint.promoWindow.start);
        const daysUntilPromo = Math.ceil((promoStart.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        if (daysUntilPromo > 0 && daysUntilPromo <= 21) {
          allReminders.push({
            id: `${sprint.id}-promo`,
            sprintId: sprint.id,
            type: 'promo',
            title: `${sprint.promoWindow.name} Approaching`,
            description: `Promo window: ${new Date(sprint.promoWindow.start).toLocaleDateString()} - ${new Date(
              sprint.promoWindow.end
            ).toLocaleDateString()}`,
            date: sprint.promoWindow.start,
            daysUntil: daysUntilPromo,
            priority: daysUntilPromo <= 7 ? 'high' : 'medium',
            icon: ShoppingBag,
            color: 'accent-gold',
          });
        }
      }
    });

    return allReminders.sort((a, b) => a.daysUntil - b.daysUntil);
  }, []);

  const filteredSprints = useMemo(() => {
    if (filterType === 'all') return sprints2026;
    if (filterType === 'current') return currentSprint ? [currentSprint] : [];
    if (filterType === 'upcoming') {
      return sprints2026.filter((s) => new Date(s.startDate) > today);
    }
    if (filterType === 'freeze') {
      return sprints2026.filter((s) => s.type === 'holiday-freeze');
    }
    return sprints2026;
  }, [filterType, currentSprint]);

  const getSprintTypeColor = (type: Sprint['type']) => {
    switch (type) {
      case 'normal':
        return 'primary-500';
      case 'short':
        return 'blue-500';
      case 'combined':
        return 'purple-500';
      case 'stability':
        return 'yellow-500';
      case 'holiday-freeze':
        return 'red-500';
      default:
        return 'primary-500';
    }
  };

  const getSprintTypeLabel = (type: Sprint['type']) => {
    switch (type) {
      case 'normal':
        return 'Normal';
      case 'short':
        return '1 Week Sprint';
      case 'combined':
        return 'Combined Release';
      case 'stability':
        return 'Stability Only';
      case 'holiday-freeze':
        return 'Holiday Freeze';
      default:
        return 'Normal';
    }
  };

  const getSprintTypeIcon = (type: Sprint['type']) => {
    switch (type) {
      case 'normal':
        return Calendar;
      case 'short':
        return Clock;
      case 'combined':
        return TrendingUp;
      case 'stability':
        return CheckCircle2;
      case 'holiday-freeze':
        return Snowflake;
      default:
        return Calendar;
    }
  };

  const getPriorityColor = (priority: Reminder['priority']) => {
    switch (priority) {
      case 'high':
        return 'status-error';
      case 'medium':
        return 'orange-500';
      case 'low':
        return 'blue-500';
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2 flex items-center gap-3">
            Sprint Calendar & Reminders
            <span className="px-3 py-1 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black text-sm font-semibold rounded-full">
              Agile One
            </span>
          </h1>
          <p className="text-primary-600">2-week sprint cadence • 2026-2027 release schedule</p>
        </div>

        <button className="px-4 py-2 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export Calendar
        </button>
      </div>

      {/* Current Sprint Banner */}
      {currentSprint && (
        <div className="bg-gradient-to-r from-accent-gold/20 to-accent-light-gold/20 border-2 border-accent-gold rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-4 bg-white rounded-xl">
                <Calendar className="w-8 h-8 text-accent-gold" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-2xl font-bold text-sephora-black">Current Sprint: {currentSprint.name}</h2>
                  <span className="px-2 py-1 bg-accent-gold text-sephora-black text-xs font-bold rounded-full">
                    ACTIVE
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-6 text-sm">
                  <div>
                    <p className="text-primary-600">Sprint Period</p>
                    <p className="font-semibold text-sephora-black">
                      {new Date(currentSprint.startDate).toLocaleDateString()} -{' '}
                      {new Date(currentSprint.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  {currentSprint.deployDate && (
                    <div>
                      <p className="text-primary-600">Deploy Date</p>
                      <p className="font-semibold text-sephora-black">
                        {new Date(currentSprint.deployDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-primary-600">Duration</p>
                    <p className="font-semibold text-sephora-black">{currentSprint.duration}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Reminders */}
      {reminders.length > 0 && (
        <div className="bg-white rounded-2xl border border-primary-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-6 h-6 text-accent-gold" />
              <h2 className="text-xl font-bold text-sephora-black">Upcoming Reminders</h2>
              <span className="px-2 py-1 bg-accent-gold/10 text-accent-gold text-xs font-bold rounded-full">
                {reminders.length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reminders.slice(0, 6).map((reminder) => {
              const Icon = reminder.icon;
              return (
                <div
                  key={reminder.id}
                  className={`p-4 border-2 border-${reminder.color} bg-${reminder.color}/5 rounded-xl`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 bg-${reminder.color}/10 rounded-lg`}>
                      <Icon className={`w-5 h-5 text-${reminder.color}`} strokeWidth={2} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-sephora-black text-sm">{reminder.title}</h3>
                        <span
                          className={`px-2 py-0.5 bg-${getPriorityColor(
                            reminder.priority
                          )}/10 text-${getPriorityColor(reminder.priority)} text-xs font-bold rounded`}
                        >
                          {reminder.daysUntil === 0 ? 'TODAY' : `${reminder.daysUntil}d`}
                        </span>
                      </div>
                      <p className="text-xs text-primary-600">{reminder.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Filter className="w-5 h-5 text-gray-500" />
        <div className="flex gap-2">
          {[
            { value: 'all', label: 'All Sprints' },
            { value: 'current', label: 'Current' },
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'freeze', label: 'Holiday Freeze' },
            { value: 'leave', label: 'Leave Calendar' },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setFilterType(filter.value as any)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                filterType === filter.value
                  ? 'bg-teams-purple text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sprint List or Leave Calendar */}
      {filterType === 'leave' ? (
        <LeaveCalendarView />
      ) : (
        <div className="space-y-3">
          {filteredSprints.map((sprint) => {
          const Icon = getSprintTypeIcon(sprint.type);
          const isCurrentSprint = currentSprint?.id === sprint.id;

          return (
            <div
              key={sprint.id}
              onClick={() => setSelectedSprint(sprint)}
              className={`bg-white rounded-xl border-2 hover:border-accent-gold shadow-sm hover:shadow-md transition-all p-5 cursor-pointer ${
                isCurrentSprint ? 'border-accent-gold bg-accent-gold/5' : 'border-primary-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  {/* Sprint Icon */}
                  <div className={`p-3 bg-${getSprintTypeColor(sprint.type)}/10 rounded-xl`}>
                    <Icon className={`w-6 h-6 text-${getSprintTypeColor(sprint.type)}`} strokeWidth={2} />
                  </div>

                  {/* Sprint Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-sephora-black">{sprint.name}</h3>
                      {isCurrentSprint && (
                        <span className="px-2 py-1 bg-accent-gold text-sephora-black text-xs font-bold rounded-full">
                          CURRENT
                        </span>
                      )}
                      <span
                        className={`px-2 py-1 bg-${getSprintTypeColor(sprint.type)}/10 text-${getSprintTypeColor(
                          sprint.type
                        )} text-xs font-semibold rounded`}
                      >
                        {getSprintTypeLabel(sprint.type)}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                      <div>
                        <p className="text-primary-600 text-xs">Start Date</p>
                        <p className="font-semibold text-sephora-black">
                          {new Date(sprint.startDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-primary-600 text-xs">End Date</p>
                        <p className="font-semibold text-sephora-black">
                          {new Date(sprint.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-primary-600 text-xs">Deploy Date</p>
                        <p className="font-semibold text-sephora-black">
                          {sprint.deployDate ? new Date(sprint.deployDate).toLocaleDateString() : 'No deploy'}
                        </p>
                      </div>
                      <div>
                        <p className="text-primary-600 text-xs">Duration</p>
                        <p className="font-semibold text-sephora-black">{sprint.duration}</p>
                      </div>
                    </div>

                    {/* Notes */}
                    {sprint.notes.length > 0 && (
                      <div className="space-y-1">
                        {sprint.notes.map((note, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-primary-600">
                            <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0 text-accent-gold" />
                            <span>{note}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Promo Window */}
                    {sprint.promoWindow && (
                      <div className="mt-2 p-2 bg-accent-gold/10 border border-accent-gold rounded-lg flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-accent-gold" />
                        <span className="text-xs font-semibold text-sephora-black">
                          {sprint.promoWindow.name}:{' '}
                          {new Date(sprint.promoWindow.start).toLocaleDateString()} -{' '}
                          {new Date(sprint.promoWindow.end).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-primary-400" />
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};

// Leave Calendar View Component
const LeaveCalendarView = () => {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newLeave, setNewLeave] = useState({
    type: 'vacation',
    startDate: '',
    endDate: '',
    reason: '',
  });

  // Load leave requests from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('spa_leave_requests');
    if (saved) {
      setLeaveRequests(JSON.parse(saved));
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
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleCreateLeave = () => {
    if (!newLeave.startDate || !newLeave.endDate) return;

    const days = calculateDays(newLeave.startDate, newLeave.endDate);
    const leave = {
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

  const handleSyncToOutlook = (leave: any) => {
    // Create Outlook calendar event
    const subject = `Leave: ${leave.type.charAt(0).toUpperCase() + leave.type.slice(1)}`;
    const body = leave.reason || 'Leave request';
    const startDate = new Date(leave.startDate).toISOString();
    const endDate = new Date(leave.endDate).toISOString();

    const outlookUrl = `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}&startdt=${startDate}&enddt=${endDate}&allday=true`;

    window.open(outlookUrl, '_blank');
  };

  const totalVacationDays = 20;
  const usedVacationDays = leaveRequests
    .filter(l => l.type === 'vacation' && l.status === 'approved')
    .reduce((sum, l) => sum + l.days, 0);
  const remainingVacationDays = totalVacationDays - usedVacationDays;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Total Leave Days</p>
          <p className="text-3xl font-bold text-gray-900">{totalVacationDays}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Used</p>
          <p className="text-3xl font-bold text-orange-600">{usedVacationDays}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Remaining</p>
          <p className="text-3xl font-bold text-green-600">{remainingVacationDays}</p>
        </div>
      </div>

      {/* Add Leave Button */}
      <button
        onClick={() => setIsCreating(true)}
        className="w-full px-6 py-3 bg-teams-purple text-white font-semibold rounded-lg hover:bg-teams-dark-purple transition-all flex items-center justify-center gap-2"
      >
        <Calendar className="w-4 h-4" />
        Request Leave
      </button>

      {/* Create Leave Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-lg w-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Request Leave</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select
                  value={newLeave.type}
                  onChange={(e) => setNewLeave({ ...newLeave, type: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none"
                >
                  <option value="vacation">Vacation</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
                <textarea
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-teams-purple outline-none"
                  placeholder="Optional..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCreateLeave}
                  className="flex-1 px-6 py-3 bg-teams-purple text-white font-semibold rounded-lg hover:bg-teams-dark-purple transition-all"
                >
                  Submit Request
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

      {/* Leave Requests */}
      <div className="space-y-3">
        {leaveRequests.map((leave) => (
          <div
            key={leave.id}
            className={`bg-white border-2 rounded-xl p-4 ${
              leave.status === 'approved' ? 'border-green-500 bg-green-50' :
              leave.status === 'rejected' ? 'border-red-500 bg-red-50' :
              'border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    leave.status === 'approved' ? 'bg-green-500 text-white' :
                    leave.status === 'rejected' ? 'bg-red-500 text-white' :
                    'bg-orange-500 text-white'
                  }`}>
                    {leave.status.toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold text-gray-900 capitalize">
                    {leave.type} Leave
                  </span>
                  <span className="text-sm text-gray-600">• {leave.days} days</span>
                </div>
                <div className="text-sm text-gray-700">
                  {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                </div>
                {leave.reason && (
                  <p className="text-sm text-gray-600 mt-2">{leave.reason}</p>
                )}
              </div>
              <button
                onClick={() => handleSyncToOutlook(leave)}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-all flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Add to Outlook
              </button>
            </div>
          </div>
        ))}
      </div>

      {leaveRequests.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No leave requests yet</p>
        </div>
      )}
    </div>
  );
};
