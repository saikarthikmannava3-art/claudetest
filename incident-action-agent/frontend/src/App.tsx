import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { PinnedBar } from './components/layout/PinnedBar';
import { ChatbotWidget } from './components/common/ChatbotWidget';
import { Toast } from './components/common/Toast';
import { FeedbackButton } from './components/common/FeedbackButton';
import { FeedbackPanel } from './components/common/FeedbackPanel';
// Login disabled
// import { PrivateRoute } from './components/auth/PrivateRoute';
// import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Notes } from './pages/Notes';
import { Meetings } from './pages/Meetings';
import { Tasks } from './pages/Tasks';
import { Reminders } from './pages/Reminders';
import { Documents } from './pages/Documents';
import { QuickLinks } from './pages/QuickLinks';
import { IncidentDetail } from './pages/IncidentDetail';
import { TriggerIncident } from './pages/TriggerIncident';
import { History } from './pages/History';
import { CodeQuality } from './pages/CodeQuality';
import { CodeReview } from './pages/CodeReview';
import CodeMonitoring from './pages/CodeMonitoring';
import { Configuration } from './pages/Configuration';
import { AIAssistant } from './pages/AIAssistant';
import { WorkflowTemplates } from './pages/WorkflowTemplates';
import { ExecutiveDashboard } from './pages/ExecutiveDashboard';
import { JiraIntegration } from './pages/JiraIntegration';
import { JiraConfiguration } from './pages/JiraConfiguration';
import { TeamsConfiguration } from './pages/TeamsConfiguration';
import { ConfluenceConfiguration } from './pages/ConfluenceConfiguration';
import { GitHubConfig } from './pages/GitHubConfig';
import { SprintCalendar } from './pages/SprintCalendar';
import { SprintPlanning } from './pages/SprintPlanning';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { LeaveCalendar } from './pages/LeaveCalendar';
import { HolidayFreeze } from './pages/HolidayFreeze';
import { useWebSocket } from './hooks/useWebSocket';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAppStore } from './store/appStore';
import { useEffect } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function AppContent() {
  const { lastMessage, isConnected } = useWebSocket();
  const { addNotification, sidebarOpen } = useAppStore();
  const [feedbackPanelOpen, setFeedbackPanelOpen] = useState(false);

  // Activate global keyboard shortcuts
  useKeyboardShortcuts();

  // Show notification when new incident is created
  useEffect(() => {
    if (lastMessage?.type === 'incident_created') {
      addNotification({
        type: 'warning',
        message: `New incident: ${lastMessage.data.title}`,
      });
    }
  }, [lastMessage, addNotification]);

  return (
    <Routes>
      {/* All Routes - No Authentication Required */}
      <Route
        path="/*"
        element={
            <div className="min-h-screen sephora-background">
              <Navbar />
              <PinnedBar />
              <div className="flex">
                <Sidebar />
                <main className={`flex-1 transition-all ${sidebarOpen ? '' : 'ml-0'}`}>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/notes" element={<Notes />} />
                    <Route path="/meetings" element={<Meetings />} />
                    <Route path="/tasks" element={<Tasks />} />
                    <Route path="/reminders" element={<Reminders />} />
                    <Route path="/documents" element={<Documents />} />
                    <Route path="/links" element={<QuickLinks />} />
                    <Route path="/sprint-calendar" element={<SprintCalendar />} />
                    <Route path="/sprint-planning" element={<SprintPlanning />} />
                    <Route path="/leave" element={<LeaveCalendar />} />
                    <Route path="/holiday-freeze" element={<HolidayFreeze />} />
                    <Route path="/incidents" element={<History />} />
                    <Route path="/incident/:id" element={<IncidentDetail />} />
                    <Route path="/trigger" element={<TriggerIncident />} />
                    <Route path="/quality" element={<CodeQuality />} />
                    <Route path="/code-review" element={<CodeReview />} />
                    <Route path="/code-monitoring" element={<CodeMonitoring />} />
                    <Route path="/analytics" element={<History />} />
                    <Route path="/workflows" element={<WorkflowTemplates />} />
                    <Route path="/executive" element={<ExecutiveDashboard />} />
                    <Route path="/jira" element={<JiraIntegration />} />
                    <Route path="/jira/config" element={<JiraConfiguration />} />
                    <Route path="/teams/config" element={<TeamsConfiguration />} />
                    <Route path="/confluence/config" element={<ConfluenceConfiguration />} />
                    <Route path="/github/config" element={<GitHubConfig />} />
                    <Route path="/manager" element={<ManagerDashboard />} />
                    <Route path="/assistant" element={<AIAssistant />} />
                    <Route path="/config" element={<Configuration />} />
                  </Routes>
                </main>
              </div>

              {/* Connection status indicator - disabled */}

              {/* Chatbot Widget - Available on all pages */}
              <ChatbotWidget />

              {/* Toast Notifications */}
              <Toast />

              {/* Global Feedback Button & Panel */}
              <FeedbackButton onClick={() => setFeedbackPanelOpen(true)} />
              <FeedbackPanel isOpen={feedbackPanelOpen} onClose={() => setFeedbackPanelOpen(false)} />
            </div>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
