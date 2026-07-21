import { TrendingUp, Target, CheckCircle2, AlertCircle } from 'lucide-react';

interface SprintProgressSectionProps {
  sprintName?: string;
  daysRemaining?: number;
  completedPoints?: number;
  totalPoints?: number;
  velocity?: number;
}

export const SprintProgressSection: React.FC<SprintProgressSectionProps> = ({
  sprintName = 'Sprint 24',
  daysRemaining = 5,
  completedPoints = 32,
  totalPoints = 45,
  velocity = 38,
}) => {
  const completionPercentage = Math.round((completedPoints / totalPoints) * 100);
  const isOnTrack = completedPoints >= velocity * (1 - daysRemaining / 14);

  return (
    <div className="space-y-6">
      {/* Sprint Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-900">{sprintName}</h4>
          <p className="text-sm text-gray-500 mt-0.5">
            {daysRemaining} days remaining
          </p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
          isOnTrack
            ? 'bg-green-100 text-green-700 border border-green-300'
            : 'bg-orange-100 text-orange-700 border border-orange-300'
        }`}>
          {isOnTrack ? (
            <>
              <CheckCircle2 className="w-3 h-3" />
              On Track
            </>
          ) : (
            <>
              <AlertCircle className="w-3 h-3" />
              At Risk
            </>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Story Points</span>
          <span className="text-sm font-semibold text-gray-900">
            {completedPoints} / {totalPoints}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teams-purple to-teams-dark-purple rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500">{completionPercentage}% complete</span>
          <span className="text-xs text-gray-500">Target: {velocity} pts</span>
        </div>
      </div>

      {/* Sprint Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-semibold text-blue-900 uppercase">Completed</span>
          </div>
          <p className="text-2xl font-bold text-blue-900">{completedPoints}</p>
          <p className="text-xs text-blue-600 mt-1">Story points</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-semibold text-purple-900 uppercase">Velocity</span>
          </div>
          <p className="text-2xl font-bold text-purple-900">{velocity}</p>
          <p className="text-xs text-purple-600 mt-1">Avg per sprint</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-lg p-4 border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-xs font-semibold text-green-900 uppercase">Progress</span>
          </div>
          <p className="text-2xl font-bold text-green-900">{completionPercentage}%</p>
          <p className="text-xs text-green-600 mt-1">Of sprint goal</p>
        </div>
      </div>

      {/* Sprint Objectives */}
      <div>
        <h5 className="text-xs font-semibold text-gray-500 uppercase mb-3">Sprint Objectives</h5>
        <div className="space-y-2">
          {[
            { text: 'Complete payment gateway integration', done: true },
            { text: 'Implement user authentication flow', done: true },
            { text: 'Deploy to staging environment', done: false },
            { text: 'Complete security audit', done: false },
          ].map((objective, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                objective.done
                  ? 'bg-teams-purple border-teams-purple'
                  : 'border-gray-300'
              }`}>
                {objective.done && <CheckCircle2 className="w-3 h-3 text-white" />}
              </div>
              <span className={`text-sm ${
                objective.done ? 'text-gray-500 line-through' : 'text-gray-900'
              }`}>
                {objective.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
