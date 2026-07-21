import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, Calendar, Users, Plus, Send, CheckCircle2, Clock, MessageSquare, Mail } from 'lucide-react';
import { Badge } from '../components/common/Badge';

export const Reminders = () => {
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const [activeTab, setActiveTab] = useState<'personal' | 'team'>('team');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Set initial tab based on URL parameter
  useEffect(() => {
    if (typeParam === 'personal') {
      setActiveTab('personal');
    } else if (typeParam === 'team') {
      setActiveTab('team');
    }
  }, [typeParam]);

  const personalReminders = [
    {
      id: '1',
      title: 'Follow up on API Gateway incident',
      message: 'Check if the fix has been deployed to production',
      scheduled_time: new Date(Date.now() + 3600000).toISOString(),
      status: 'pending',
      related_to: 'INC-456',
      related_type: 'incident'
    },
    {
      id: '2',
      title: 'Review PR for payment service',
      message: 'Code review needed for payment service updates',
      scheduled_time: new Date(Date.now() + 7200000).toISOString(),
      status: 'pending',
      related_to: 'PR-123',
      related_type: 'pr'
    }
  ];

  const teamsReminders = [
    {
      id: '3',
      title: 'Sprint Planning Meeting Reminder',
      message: 'Sprint 24 planning starts in 15 minutes. Please prepare your updates.',
      scheduled_time: new Date(Date.now() + 900000).toISOString(),
      status: 'pending',
      teams_channel: '#engineering',
      recipients: ['team@sephora.com']
    },
    {
      id: '4',
      title: 'Code freeze reminder',
      message: 'Reminder: Code freeze for release v2.5.0 starts tomorrow at 5 PM',
      scheduled_time: new Date(Date.now() + 86400000).toISOString(),
      status: 'sent',
      teams_channel: '#announcements',
      recipients: ['engineering-team@sephora.com']
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'text-status-success';
      case 'pending': return 'text-status-warning';
      case 'failed': return 'text-status-error';
      default: return 'text-primary-600';
    }
  };

  const formatTimeRemaining = (scheduledTime: string) => {
    const diff = new Date(scheduledTime).getTime() - Date.now();
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `in ${days} day${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `in ${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `in ${minutes}m`;
    } else {
      return 'soon';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center space-x-3">
            <Bell className="w-8 h-8 text-teams-purple" />
            <span>Follow-up & Reminders</span>
          </h1>
          <p className="text-gray-600">
            Manage personal reminders and team notifications via Microsoft Teams
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-6 py-3 bg-teams-purple text-white font-semibold rounded-lg hover:bg-teams-dark-purple transition-all flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Create Reminder</span>
        </button>
      </div>

      {/* Tab Selection */}
      <div className="flex items-center space-x-2 border-b border-primary-200">
        <button
          onClick={() => setActiveTab('personal')}
          className={`px-6 py-3 font-medium transition-all relative ${
            activeTab === 'personal'
              ? 'text-teams-purple'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4" />
            <span>Personal Reminders</span>
            <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-xs">
              {personalReminders.filter(r => r.status === 'pending').length}
            </span>
          </div>
          {activeTab === 'personal' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teams-purple" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className={`px-6 py-3 font-medium transition-all relative ${
            activeTab === 'team'
              ? 'text-teams-purple'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Team Reminders</span>
            <span className="bg-teams-purple/10 text-teams-purple px-2 py-0.5 rounded-full text-xs">
              {teamsReminders.filter(r => r.status === 'pending').length}
            </span>
          </div>
          {activeTab === 'team' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teams-purple" />
          )}
        </button>
      </div>

      {/* Personal Reminders Tab */}
      {activeTab === 'personal' && (
        <div className="space-y-4">
          {/* Integration Info Card */}
          <div className="card p-6 bg-gradient-to-r from-status-info/5 to-accent-gold/5 border-l-4 border-status-info">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-status-info/10 rounded-lg">
                <Mail className="w-6 h-6 text-status-info" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sephora-black mb-1">
                  Outlook Integration Active
                </h3>
                <p className="text-sm text-primary-600 mb-3">
                  Personal reminders will be sent to your Outlook calendar and email
                </p>
                <div className="flex items-center space-x-4 text-xs text-primary-600">
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-status-success" />
                    <span>Calendar sync enabled</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-status-success" />
                    <span>Email notifications enabled</span>
                  </div>
                </div>
              </div>
              <button className="btn-secondary text-sm">
                Configure
              </button>
            </div>
          </div>

          {/* Personal Reminders List */}
          <div className="space-y-3">
            {personalReminders.map((reminder) => (
              <div key={reminder.id} className="card p-5 hover:shadow-lg transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-sephora-black">{reminder.title}</h3>
                      <Badge
                        variant="status"
                        value={reminder.status === 'pending' ? 'active' : 'resolved'}
                      />
                    </div>

                    <p className="text-sm text-primary-700 mb-3">{reminder.message}</p>

                    <div className="flex items-center space-x-4 text-xs text-primary-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatTimeRemaining(reminder.scheduled_time)}</span>
                      </div>
                      {reminder.related_to && (
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="w-4 h-4" />
                          <span>
                            Related: {reminder.related_type} {reminder.related_to}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button className="p-2 hover:bg-primary-50 rounded-md transition-colors">
                      <Calendar className="w-5 h-5 text-primary-600" />
                    </button>
                    <button className="p-2 hover:bg-primary-50 rounded-md transition-colors">
                      <Send className="w-5 h-5 text-accent-gold" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {personalReminders.length === 0 && (
              <div className="text-center py-12">
                <Bell className="w-16 h-16 text-primary-300 mx-auto mb-4" />
                <p className="text-primary-600">No personal reminders yet</p>
                <button className="btn-gold mt-4">Create Your First Reminder</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Team Reminders Tab */}
      {activeTab === 'team' && (
        <div className="space-y-4">
          {/* Teams Integration Info */}
          <div className="card p-6 bg-gradient-to-r from-accent-gold/5 to-status-success/5 border-l-4 border-accent-gold">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-accent-gold/10 rounded-lg">
                <Users className="w-6 h-6 text-accent-gold" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sephora-black mb-1">
                  Microsoft Teams Integration Active
                </h3>
                <p className="text-sm text-primary-600 mb-3">
                  Team reminders will schedule and send messages automatically to Microsoft Teams channels and direct messages
                </p>
                <div className="flex items-center space-x-4 text-xs text-primary-600">
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-status-success" />
                    <span>Connected to 5 channels</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-status-success" />
                    <span>Bot permissions verified</span>
                  </div>
                </div>
              </div>
              <button className="btn-secondary text-sm">
                Manage Channels
              </button>
            </div>
          </div>

          {/* Teams Reminders List */}
          <div className="space-y-3">
            {teamsReminders.map((reminder) => (
              <div key={reminder.id} className="card p-5 hover:shadow-lg transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-sephora-black">{reminder.title}</h3>
                      <Badge
                        variant="status"
                        value={reminder.status === 'sent' ? 'resolved' : 'active'}
                      />
                    </div>

                    <p className="text-sm text-primary-700 mb-3">{reminder.message}</p>

                    <div className="flex items-center space-x-4 text-xs text-primary-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {reminder.status === 'sent'
                            ? 'Sent'
                            : formatTimeRemaining(reminder.scheduled_time)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>{reminder.teams_channel}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{reminder.recipients.length} recipient(s)</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {reminder.status === 'sent' ? (
                      <div className="flex items-center space-x-1 text-status-success text-xs">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Sent</span>
                      </div>
                    ) : (
                      <>
                        <button className="btn-secondary text-xs">Edit</button>
                        <button className="btn-gold text-xs flex items-center space-x-1">
                          <Send className="w-3 h-3" />
                          <span>Send Now</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {teamsReminders.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-primary-300 mx-auto mb-4" />
                <p className="text-primary-600">No Teams reminders scheduled</p>
                <button className="btn-gold mt-4">Schedule a Teams Message</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5 hover:shadow-lg transition-all cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-status-info/10 rounded-lg">
              <Calendar className="w-6 h-6 text-status-info" />
            </div>
            <div>
              <h4 className="font-semibold text-sephora-black">Meeting Reminders</h4>
              <p className="text-xs text-primary-600">Auto-remind before meetings</p>
            </div>
          </div>
        </div>

        <div className="card p-5 hover:shadow-lg transition-all cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-accent-gold/10 rounded-lg">
              <MessageSquare className="w-6 h-6 text-accent-gold" />
            </div>
            <div>
              <h4 className="font-semibold text-sephora-black">Incident Follow-ups</h4>
              <p className="text-xs text-primary-600">Track incident resolutions</p>
            </div>
          </div>
        </div>

        <div className="card p-5 hover:shadow-lg transition-all cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-status-success/10 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-status-success" />
            </div>
            <div>
              <h4 className="font-semibold text-sephora-black">Task Reminders</h4>
              <p className="text-xs text-primary-600">Never miss a deadline</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
