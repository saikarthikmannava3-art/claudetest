import { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Video,
  Plus,
  FileText,
  List,
  Grid,
  ExternalLink,
  Copy,
  Check,
  Edit,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { calendarApi, type CalendarEvent as APICalendarEvent } from '../services/api';

interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  attendees: string[];
  teamsLink: string;
  notes?: string;
  status: 'upcoming' | 'today' | 'past';
}

const generateTeamsLink = (meetingId: string): string => {
  return `https://teams.microsoft.com/l/meetup-join/${meetingId}`;
};

export const Meetings = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [isCreating, setIsCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    date: '',
    time: '',
    duration: 30,
    attendees: '',
    notes: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  // Fetch real calendar events from Outlook .ics feed
  const fetchCalendarEvents = async () => {
    setIsLoading(true);
    try {
      // Your Outlook calendar .ics URL
      const icsUrl = 'https://outlook.office365.com/owa/calendar/a04860e1d94240dd885a75b150a95fd3@sephora.com/0daee1f49bce4514b0ac0adffd74fc046725823340712880501/calendar.ics';

      const events = await calendarApi.fetchEvents(icsUrl, 30);

      // Transform API events to Meeting format
      // Filter: Only show "Busy" events (actual meetings) for TODAY only
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      const transformedMeetings: Meeting[] = events
        .filter(event => {
          // Show only actual meetings for today — exclude "Free" and all-day events
          const eventDate = event.start.split('T')[0];
          const isFree = event.summary?.toLowerCase() === 'free';
          const startDt = new Date(event.start);
          const endDt = new Date(event.end);
          const durationMin = Math.round((endDt.getTime() - startDt.getTime()) / 60000);
          // Skip free blocks, all-day events, and suspiciously long blocks (>8 hours)
          return !event.isAllDay && !isFree && durationMin <= 480 && eventDate === todayStr;
        })
        .map((event: APICalendarEvent) => {
          const startDate = new Date(event.start);
          const endDate = new Date(event.end);
          const duration = Math.round((endDate.getTime() - startDate.getTime()) / 60000); // minutes

          // Use real title if available, otherwise create from time
          const timeSlot = startDate.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          const meetingTitle = (event.summary && event.summary !== 'Busy' && event.summary !== 'Tentative')
            ? event.summary
            : `Meeting at ${timeSlot}`;

          return {
            id: event.uid,
            title: meetingTitle,
            date: startDate.toISOString().split('T')[0],
            time: startDate.toTimeString().slice(0, 5), // HH:mm format
            duration,
            attendees: ['Outlook Calendar'],
            teamsLink: event.description?.includes('teams.microsoft.com')
              ? event.description.match(/https:\/\/teams\.microsoft\.com[^\s<>"]*/)?.[0] || generateTeamsLink(event.uid)
              : generateTeamsLink(event.uid),
            notes: event.location || 'Synced from Outlook calendar',
            status: 'today',
          };
        });

      setMeetings(transformedMeetings);
      setLastSync(new Date().toISOString());

      // Save to localStorage as cache
      localStorage.setItem('spa_meetings', JSON.stringify(transformedMeetings));
      localStorage.setItem('spa_meetings_last_sync', new Date().toISOString());

    } catch (error) {
      console.error('Failed to fetch calendar events:', error);
      // Fallback to localStorage if API fails
      const saved = localStorage.getItem('spa_meetings');
      if (saved) {
        setMeetings(JSON.parse(saved));
        const lastSyncTime = localStorage.getItem('spa_meetings_last_sync');
        setLastSync(lastSyncTime);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Load calendar events on mount
  useEffect(() => {
    fetchCalendarEvents();
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (meetings.length > 0) {
      localStorage.setItem('spa_meetings', JSON.stringify(meetings));
    }
  }, [meetings]);

  const handleCreateMeeting = () => {
    if (!newMeeting.title || !newMeeting.date || !newMeeting.time) return;

    const meeting: Meeting = {
      id: Date.now().toString(),
      title: newMeeting.title,
      date: newMeeting.date,
      time: newMeeting.time,
      duration: newMeeting.duration,
      attendees: newMeeting.attendees.split(',').map(a => a.trim()).filter(a => a),
      teamsLink: generateTeamsLink(`${newMeeting.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`),
      notes: newMeeting.notes,
      status: new Date(newMeeting.date).toDateString() === new Date().toDateString() ? 'today' : 'upcoming',
    };

    setMeetings([meeting, ...meetings]);
    setNewMeeting({ title: '', date: '', time: '', duration: 30, attendees: '', notes: '' });
    setIsCreating(false);
  };

  const handleCopyLink = (teamsLink: string, id: string) => {
    navigator.clipboard.writeText(teamsLink);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteMeeting = (id: string) => {
    if (confirm('Delete this meeting?')) {
      setMeetings(meetings.filter(m => m.id !== id));
    }
  };

  // Sort meetings by date/time
  const sortedMeetings = [...meetings].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`).getTime();
    const dateB = new Date(`${b.date}T${b.time}`).getTime();
    return dateA - dateB;
  });

  // Group meetings by month for calendar view
  const groupedByMonth = sortedMeetings.reduce((acc, meeting) => {
    const monthKey = new Date(meeting.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(meeting);
    return acc;
  }, {} as Record<string, Meeting[]>);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">Today's Meetings</h1>
          <p className="text-primary-600">
            {isLoading ? 'Syncing from Outlook calendar...' :
              meetings.length === 0
                ? 'No meetings scheduled for today'
                : `${meetings.length} meeting${meetings.length > 1 ? 's' : ''} • ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`
            }
            {lastSync && !isLoading && (
              <span className="text-sm text-primary-400 ml-2">
                • Last synced: {new Date(lastSync).toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Refresh Button */}
          <button
            onClick={fetchCalendarEvents}
            disabled={isLoading}
            className={`px-4 py-2 bg-white border border-primary-200 rounded-lg flex items-center gap-2 transition-all hover:border-accent-gold hover:text-accent-gold ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="text-sm font-medium">
              {isLoading ? 'Syncing...' : 'Refresh'}
            </span>
          </button>

          {/* View Toggle */}
          <div className="flex bg-white border border-primary-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 flex items-center gap-2 transition-colors ${
                viewMode === 'list'
                  ? 'bg-accent-gold text-sephora-black'
                  : 'text-primary-600 hover:bg-primary-50'
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 flex items-center gap-2 transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-accent-gold text-sephora-black'
                  : 'text-primary-600 hover:bg-primary-50'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              Calendar
            </button>
          </div>

          <button
            onClick={() => setIsCreating(true)}
            className="px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Meeting
          </button>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {sortedMeetings.map((meeting) => (
            <div
              key={meeting.id}
              className={`bg-white border rounded-2xl p-6 transition-all hover:shadow-lg ${
                meeting.status === 'today'
                  ? 'border-accent-gold bg-accent-gold/5'
                  : 'border-primary-200 hover:border-accent-gold'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Date Badge */}
                <div className="bg-sephora-black text-white rounded-xl p-4 text-center min-w-[80px]">
                  <p className="text-2xl font-bold">{new Date(meeting.date).getDate()}</p>
                  <p className="text-xs uppercase">
                    {new Date(meeting.date).toLocaleDateString('en-US', { month: 'short' })}
                  </p>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-sephora-black mb-2">{meeting.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-primary-600">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {meeting.time} ({meeting.duration} min)
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {meeting.attendees.length} attendees
                        </span>
                      </div>
                    </div>

                    {meeting.status === 'today' && (
                      <span className="px-3 py-1 bg-accent-gold text-sephora-black rounded-full text-xs font-semibold">
                        Today
                      </span>
                    )}
                  </div>

                  {/* Attendees */}
                  {meeting.attendees.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-primary-500 mb-2">Attendees:</p>
                      <div className="flex flex-wrap gap-2">
                        {meeting.attendees.map((attendee, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                          >
                            {attendee}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {meeting.notes && (
                    <p className="text-sm text-primary-600 mb-4 italic">{meeting.notes}</p>
                  )}

                  {/* Teams Link & Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-primary-100">
                    <div className="flex items-center gap-3">
                      {/* Join Teams Button */}
                      <a
                        href={meeting.teamsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 font-medium"
                      >
                        <Video className="w-4 h-4" />
                        Join Teams Meeting
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      {/* Copy Link */}
                      <button
                        onClick={() => handleCopyLink(meeting.teamsLink, meeting.id)}
                        className="px-4 py-2 bg-white border border-primary-200 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors flex items-center gap-2"
                      >
                        {copiedId === meeting.id ? (
                          <>
                            <Check className="w-4 h-4 text-green-600" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy Link
                          </>
                        )}
                      </button>
                    </div>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteMeeting(meeting.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {sortedMeetings.length === 0 && (
            <div className="text-center py-16 bg-white border border-primary-200 rounded-xl">
              <CalendarIcon className="w-16 h-16 text-primary-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-sephora-black mb-2">No meetings scheduled</h3>
              <p className="text-primary-600 mb-6">Create your first meeting with a Teams link</p>
              <button
                onClick={() => setIsCreating(true)}
                className="px-6 py-3 bg-accent-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Meeting
              </button>
            </div>
          )}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="space-y-8">
          {Object.entries(groupedByMonth).map(([month, monthMeetings]) => (
            <div key={month}>
              <h2 className="text-xl font-bold text-sephora-black mb-4">{month}</h2>
              <div className="grid md:grid-cols-7 gap-2">
                {/* Day headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-sm font-semibold text-primary-600 py-2">
                    {day}
                  </div>
                ))}

                {/* Calendar days */}
                {Array.from({ length: 35 }, (_, i) => {
                  const firstDay = new Date(monthMeetings[0].date);
                  const monthStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1);
                  const dayOfWeek = monthStart.getDay();
                  const dayNumber = i - dayOfWeek + 1;
                  const currentDate = new Date(monthStart.getFullYear(), monthStart.getMonth(), dayNumber);
                  const dateStr = currentDate.toISOString().split('T')[0];

                  const dayMeetings = monthMeetings.filter(m => m.date === dateStr);
                  const isCurrentMonth = currentDate.getMonth() === monthStart.getMonth();
                  const isToday = dateStr === new Date().toISOString().split('T')[0];

                  return (
                    <div
                      key={i}
                      className={`min-h-[100px] border rounded-lg p-2 ${
                        isCurrentMonth ? 'bg-white border-primary-200' : 'bg-primary-50 border-primary-100'
                      } ${isToday ? 'ring-2 ring-accent-gold' : ''}`}
                    >
                      <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-accent-gold' : 'text-primary-600'}`}>
                        {isCurrentMonth ? dayNumber : ''}
                      </div>
                      <div className="space-y-1">
                        {dayMeetings.map((meeting) => (
                          <div
                            key={meeting.id}
                            className="bg-purple-100 text-purple-700 text-xs p-2 rounded cursor-pointer hover:bg-purple-200 transition-colors"
                            title={`${meeting.title} at ${meeting.time}`}
                          >
                            <div className="font-semibold truncate">{meeting.time}</div>
                            <div className="truncate">{meeting.title}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {Object.keys(groupedByMonth).length === 0 && (
            <div className="text-center py-16 bg-white border border-primary-200 rounded-xl">
              <CalendarIcon className="w-16 h-16 text-primary-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-sephora-black mb-2">No meetings on calendar</h3>
              <p className="text-primary-600 mb-6">Create your first meeting to see it on the calendar</p>
            </div>
          )}
        </div>
      )}

      {/* Create Meeting Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-sephora-black mb-6">Create Teams Meeting</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Meeting Title</label>
                <input
                  type="text"
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                  placeholder="Sprint Planning, 1:1, etc."
                  className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                  autoFocus
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={newMeeting.date}
                    onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">Time</label>
                  <input
                    type="time"
                    value={newMeeting.time}
                    onChange={(e) => setNewMeeting({ ...newMeeting, time: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Duration (minutes)</label>
                <select
                  value={newMeeting.duration}
                  onChange={(e) => setNewMeeting({ ...newMeeting, duration: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  Attendees (comma separated)
                </label>
                <input
                  type="text"
                  value={newMeeting.attendees}
                  onChange={(e) => setNewMeeting({ ...newMeeting, attendees: e.target.value })}
                  placeholder="Team Lead, Backend Team, QA Team"
                  className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Notes (Optional)</label>
                <textarea
                  value={newMeeting.notes}
                  onChange={(e) => setNewMeeting({ ...newMeeting, notes: e.target.value })}
                  placeholder="Agenda, topics to discuss..."
                  rows={3}
                  className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:border-accent-gold outline-none"
                />
              </div>

              <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <p className="text-sm text-purple-700 flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  A Teams meeting link will be automatically generated
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateMeeting}
                  className="flex-1 px-6 py-3 bg-sephora-black text-white font-semibold rounded-xl hover:bg-primary-800 transition-all"
                >
                  Create Meeting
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
