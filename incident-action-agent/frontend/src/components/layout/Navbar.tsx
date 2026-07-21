import { Bell, Menu, Settings, Sparkles, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAppStore } from '../../store/appStore';
import { useWebSocket } from '../../hooks/useWebSocket';
import { SephoraLogo } from '../common/SephoraLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { FeedbackWidget } from '../common/FeedbackWidget';

export const Navbar = () => {
  const { toggleSidebar, notifications } = useAppStore();
  const { isConnected } = useWebSocket();
  const [showFeedback, setShowFeedback] = useState(false);

  const unreadCount = notifications.length;

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="px-4 py-2">
          <div className="flex items-center justify-between">
            {/* Left side */}
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleSidebar}
                className="p-2 rounded hover:bg-gray-100 transition-colors text-gray-700"
                aria-label="Toggle sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link to="/" className="flex items-center space-x-3 hover:bg-gray-50 px-3 py-2 rounded transition-colors">
                <div className="w-8 h-8 bg-teams-purple rounded flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h1 className="text-base font-semibold text-gray-900">SPA</h1>
                    <span className="text-xs text-gray-500">• Sephora Personal Assistant</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {getGreeting()}, Karthik
                  </p>
                </div>
              </Link>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-2">
              {/* Connection status */}
              <div className="flex items-center space-x-2 px-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-status-success' : 'bg-status-error'
                  }`}
                />
                <span className="text-xs text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              {/* Notifications */}
              <button className="relative p-2 rounded hover:bg-gray-100 transition-colors text-gray-700">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-status-error text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Feedback */}
              <button
                onClick={() => setShowFeedback(true)}
                className="p-2 rounded hover:bg-gray-100 transition-colors text-gray-700"
                title="Share Feedback"
              >
                <MessageSquare className="w-5 h-5" />
              </button>

              {/* Settings */}
              <Link to="/config" className="p-2 rounded hover:bg-gray-100 transition-colors text-gray-700">
                <Settings className="w-5 h-5" />
              </Link>

              {/* User menu */}
              <div className="relative group">
                <button className="flex items-center space-x-2 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 bg-teams-purple rounded-full flex items-center justify-center font-semibold text-white text-sm">
                    {useAppStore.getState().user?.name.charAt(0).toUpperCase() || 'K'}
                  </div>
                </button>

                {/* Dropdown */}
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <div className="p-4 border-b border-gray-200">
                    <p className="text-sm font-semibold text-gray-900">
                      {useAppStore.getState().user?.name || 'Karthik'}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {useAppStore.getState().user?.email || 'saikarthik.mannava@sephora.com'}
                    </p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        window.location.href = '/';
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-status-error hover:bg-red-50 rounded transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Feedback Modal */}
      <FeedbackWidget isOpen={showFeedback} onClose={() => setShowFeedback(false)} />
    </>
  );
};
