import { Calendar, Users, Video, Clock } from 'lucide-react';

interface Meeting {
  id: string;
  title: string;
  time: string;
  duration: string;
  attendees: number;
  type: 'teams' | 'zoom' | 'in-person';
  link?: string;
}

interface MeetingsSectionProps {
  meetings?: Meeting[];
}

export const MeetingsSection: React.FC<MeetingsSectionProps> = ({ meetings = [] }) => {
  const defaultMeetings: Meeting[] = [
    {
      id: '1',
      title: 'Daily Standup',
      time: '9:00 AM',
      duration: '15 min',
      attendees: 8,
      type: 'teams',
      link: 'https://teams.microsoft.com/l/meetup-join/...',
    },
    {
      id: '2',
      title: 'Sprint Planning',
      time: '2:00 PM',
      duration: '1 hour',
      attendees: 12,
      type: 'teams',
      link: 'https://teams.microsoft.com/l/meetup-join/...',
    },
    {
      id: '3',
      title: 'Code Review Session',
      time: '4:00 PM',
      duration: '30 min',
      attendees: 4,
      type: 'teams',
      link: 'https://teams.microsoft.com/l/meetup-join/...',
    },
  ];

  const displayMeetings = meetings.length > 0 ? meetings : defaultMeetings;

  const getMeetingIcon = (type: string) => {
    switch (type) {
      case 'teams': return <Video className="w-4 h-4 text-teams-purple" />;
      case 'zoom': return <Video className="w-4 h-4 text-blue-600" />;
      case 'in-person': return <Users className="w-4 h-4 text-green-600" />;
      default: return <Calendar className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-3">
      {displayMeetings.map((meeting) => (
        <div
          key={meeting.id}
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:border-teams-purple hover:shadow-sm transition-all group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1">
              <div className="p-2 bg-white rounded-lg border border-gray-200 mt-0.5">
                {getMeetingIcon(meeting.type)}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm text-gray-900 group-hover:text-teams-purple mb-1">
                  {meeting.title}
                </h4>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {meeting.time}
                  </span>
                  <span>•</span>
                  <span>{meeting.duration}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {meeting.attendees}
                  </span>
                </div>
              </div>
            </div>
            {meeting.link && (
              <a
                href={meeting.link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-teams-purple text-white text-xs font-semibold rounded hover:bg-teams-dark-purple transition-colors"
              >
                Join
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
