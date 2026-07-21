import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Calendar,
  CheckSquare,
  StickyNote,
  Link as LinkIcon,
  Target,
  Clock,
  TrendingUp,
  AlertTriangle,
  Briefcase,
  User,
  Code,
  Zap,
  ExternalLink,
  ArrowRight,
  ChevronRight,
  Activity,
  Sparkles,
  TrendingDown,
  Lightbulb,
  GitBranch,
  AlertCircle,
  Bug,
  FileText,
  BarChart3,
  Users,
  Flame,
  Settings,
  Home,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  X,
  Github,
  Star,
  GitPullRequest,
  GripVertical,
  Pin
} from 'lucide-react';
import { useIncidentMetrics } from '../hooks/useIncidents';
import { Badge } from '../components/common/Badge';
import { RepoCard } from '../components/dashboard/RepoCard';
import axios from 'axios';

interface JiraAnalysis {
  ticket_key: string;
  repo_link: string | null;
  estimated_eta: string;
  estimated_story_points: number;
  complexity: string;
  suggestions: string[];
  technical_breakdown: string[];
  potential_challenges: string[];
  confidence: string;
}

type UserRole = 'personal' | 'dev' | 'qa' | 'product' | 'manager' | 'pjm' | 'producer';

export const Dashboard = () => {
  const [activeRole, setActiveRole] = useState<UserRole>('personal');
  const { data: metrics } = useIncidentMetrics();
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
  const [ticketAnalysis, setTicketAnalysis] = useState<Record<string, JiraAnalysis>>({});
  const [loadingAnalysis, setLoadingAnalysis] = useState<string | null>(null);
  const [isPriorityActionsExpanded, setIsPriorityActionsExpanded] = useState(true);
  const [isSprintProgressExpanded, setIsSprintProgressExpanded] = useState(true);
  const [isEngineeringResourcesExpanded, setIsEngineeringResourcesExpanded] = useState(true);
  const [showCustomizationModal, setShowCustomizationModal] = useState(false);
  const [visibleRoles, setVisibleRoles] = useState<Record<UserRole, boolean>>({
    personal: true,
    dev: true,
    qa: true,
    product: true,
    manager: true,
    pjm: true,
    producer: true,
  });
  const [githubRepos, setGithubRepos] = useState<any[]>([]);
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [repoSearchTerm, setRepoSearchTerm] = useState('');
  const [marvelTickets, setMarvelTickets] = useState<any[]>([]);
  const [loadingMarvelTickets, setLoadingMarvelTickets] = useState(false);
  const [todayMeetings, setTodayMeetings] = useState<any[]>([]);
  const [loadingMeetings, setLoadingMeetings] = useState(false);

  // Section ordering and pinning
  const [sectionOrder, setSectionOrder] = useState<Record<UserRole, string[]>>({
    personal: [],
    dev: ['engineering', 'priority', 'sprint'],
    qa: ['priority', 'sprint'],
    product: ['sprint', 'priority'],
    manager: ['priority', 'sprint', 'engineering'],
    pjm: ['sprint', 'priority'],
    producer: ['sprint', 'priority']
  });
  const [pinnedSections, setPinnedSections] = useState<string[]>([]);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);

  // Load saved section order and pins from localStorage
  useEffect(() => {
    const savedOrder = localStorage.getItem('sectionOrder');
    if (savedOrder) {
      setSectionOrder(JSON.parse(savedOrder));
    }
    const savedPins = localStorage.getItem('pinnedSections');
    if (savedPins) {
      setPinnedSections(JSON.parse(savedPins));
    }
  }, []);

  // Fetch GitHub repos (only -app repos)
  useEffect(() => {
    const fetchGithubRepos = async () => {
      setLoadingGithub(true);
      setGithubError(null);
      try {
        const response = await axios.get('http://localhost:8000/api/integrations/github/repos', {
          params: {
            name_filter: '-app'
          }
        });
        setGithubRepos(response.data.repos || []);
      } catch (error: any) {
        console.error('Failed to fetch GitHub repos:', error);
        setGithubError(error.response?.data?.detail || 'Failed to fetch GitHub repos. Please configure your GitHub token.');
      } finally {
        setLoadingGithub(false);
      }
    };

    if (activeRole === 'dev' || activeRole === 'manager') {
      fetchGithubRepos();
    }
  }, [activeRole]);

  // Fetch Marvels team Jira tickets from real Sephora Jira (board 1590, filter 14870)
  useEffect(() => {
    const fetchMarvelTickets = async () => {
      setLoadingMarvelTickets(true);
      try {
        const response = await axios.get('http://localhost:8000/api/integrations/jira/issues', {
          params: {
            jql: 'project=PDE AND labels in ("P13N-MARVELS","P13N-Marvels") AND status not in (Done, Closed) ORDER BY updated DESC',
            limit: 20
          }
        });
        setMarvelTickets(response.data.issues || []);
      } catch (error: any) {
        console.error('Failed to fetch Marvels tickets:', error);
      } finally {
        setLoadingMarvelTickets(false);
      }
    };

    fetchMarvelTickets();
  }, []);

  // Fetch today's meetings from Outlook .ics feed
  useEffect(() => {
    const fetchMeetings = async () => {
      setLoadingMeetings(true);
      try {
        const response = await axios.post('http://localhost:8000/api/calendar/fetch-ics-events', {
          icsUrl: 'https://outlook.office365.com/owa/calendar/a04860e1d94240dd885a75b150a95fd3@sephora.com/0daee1f49bce4514b0ac0adffd74fc046725823340712880501/calendar.ics',
          daysAhead: 1
        });
        const events = response.data.events || [];
        // Filter to today's events only
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const todayEvents = events.filter((e: any) => {
          const eventDate = new Date(e.start).toISOString().split('T')[0];
          return eventDate === todayStr && !e.isAllDay;
        });
        setTodayMeetings(todayEvents);
      } catch (error: any) {
        console.error('Failed to fetch meetings:', error);
      } finally {
        setLoadingMeetings(false);
      }
    };

    fetchMeetings();
  }, []);

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening';

  // Drag handlers for dashboard sections
  const handleSectionDragStart = (e: React.DragEvent, sectionId: string) => {
    setDraggedSection(sectionId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSectionDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: string) => {
    e.preventDefault();
    if (draggedSection && draggedSection !== targetSectionId) {
      const currentOrder = sectionOrder[activeRole];
      const newOrder = [...currentOrder];
      const draggedIndex = newOrder.indexOf(draggedSection);
      const targetIndex = newOrder.indexOf(targetSectionId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        newOrder.splice(draggedIndex, 1);
        newOrder.splice(targetIndex, 0, draggedSection);

        const updatedOrder = { ...sectionOrder, [activeRole]: newOrder };
        setSectionOrder(updatedOrder);
        localStorage.setItem('sectionOrder', JSON.stringify(updatedOrder));
      }
    }
    setDraggedSection(null);
  };

  const togglePin = (sectionId: string) => {
    const newPins = pinnedSections.includes(sectionId)
      ? pinnedSections.filter(id => id !== sectionId)
      : [...pinnedSections, sectionId];

    setPinnedSections(newPins);
    localStorage.setItem('pinnedSections', JSON.stringify(newPins));

    // Update personal dashboard to include/remove this section
    const personalOrder = sectionOrder.personal;
    let newPersonalOrder;

    if (newPins.includes(sectionId) && !personalOrder.includes(sectionId)) {
      newPersonalOrder = [...personalOrder, sectionId];
    } else if (!newPins.includes(sectionId) && personalOrder.includes(sectionId)) {
      newPersonalOrder = personalOrder.filter(id => id !== sectionId);
    }

    if (newPersonalOrder) {
      const updatedOrder = { ...sectionOrder, personal: newPersonalOrder };
      setSectionOrder(updatedOrder);
      localStorage.setItem('sectionOrder', JSON.stringify(updatedOrder));
    }
  };

  // No fallback — only real Jira data
  const priorityJiraTickets: any[] = [];

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'bg-status-error text-white';
      case 'high': return 'bg-status-warning text-sephora-black';
      case 'medium': return 'bg-status-info text-white';
      default: return 'bg-primary-200 text-primary-700';
    }
  };

  const formatTimeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);

    if (hours > 0) return `${hours}h ago`;
    return `${minutes}m ago`;
  };

  const getAIAnalysis = async (ticket: typeof priorityJiraTickets[0]) => {
    if (ticketAnalysis[ticket.key]) {
      setExpandedTicket(expandedTicket === ticket.key ? null : ticket.key);
      return;
    }

    setLoadingAnalysis(ticket.key);
    try {
      const response = await axios.post('http://localhost:8000/api/ai/analyze-jira', {
        ticket_key: ticket.key,
        summary: ticket.summary,
        description: `Fix critical bug in payment gateway. This issue is causing intermittent 503 errors affecting checkout flow. Repository: https://github.com/sephora/payment-service`,
        priority: ticket.priority,
        status: ticket.status
      });

      setTicketAnalysis(prev => ({
        ...prev,
        [ticket.key]: response.data
      }));
      setExpandedTicket(ticket.key);
    } catch (error) {
      console.error('Failed to get AI analysis:', error);
    } finally {
      setLoadingAnalysis(null);
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Low': return 'text-status-success bg-status-success/10';
      case 'Medium': return 'text-status-info bg-status-info/10';
      case 'High': return 'text-status-warning bg-status-warning/10';
      case 'Very High': return 'text-status-error bg-status-error/10';
      default: return 'text-primary-600 bg-primary-100';
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50/20 to-white">
      <div className="max-w-[1400px] mx-auto px-8 py-10 space-y-8">
        {/* Premium Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {/* Greeting */}
          <div className="space-y-1.5">
            <h1 className="text-3xl font-semibold tracking-tight text-sephora-black">
              Good morning, Karthik 👋
            </h1>
            <p className="text-sm text-primary-500 font-light tracking-wide">
              Your AI-powered engineering companion • Elevate your productivity
            </p>
          </div>

          {/* Role Selector */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {[
                { role: 'personal' as UserRole, label: 'Personal', icon: Home },
                { role: 'dev' as UserRole, label: 'Developer', icon: Code },
                { role: 'qa' as UserRole, label: 'QA', icon: CheckSquare },
                { role: 'product' as UserRole, label: 'Product', icon: Target },
                { role: 'manager' as UserRole, label: 'Manager', icon: User },
                { role: 'pjm' as UserRole, label: 'PJM', icon: Briefcase },
                { role: 'producer' as UserRole, label: 'Producer', icon: Activity },
              ].filter((item) => visibleRoles[item.role]).map((item) => (
                <motion.button
                  key={item.role}
                  onClick={() => setActiveRole(item.role)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${
                    activeRole === item.role
                      ? 'bg-teams-purple text-white shadow-lg shadow-teams-purple/30'
                      : 'bg-white/80 text-primary-600 hover:bg-white hover:shadow-md border border-primary-100/50'
                  }`}
                >
                  <item.icon className={`w-4 h-4 transition-transform ${activeRole === item.role ? 'scale-110' : ''}`} strokeWidth={2.5} />
                  <span>{item.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Customization Button */}
            <button
              onClick={() => setShowCustomizationModal(true)}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 bg-white/60 text-primary-600 hover:bg-accent-gold hover:text-sephora-black border border-primary-100/50"
            >
              <Settings className="w-4 h-4" strokeWidth={2.5} />
              <span>Customize</span>
            </button>
          </div>
        </motion.div>

      {/* Role-Based Dashboard */}
      <AnimatePresence mode="wait">
        {/* Personal Dashboard */}
        {activeRole === 'personal' && (
          <motion.div
            key="personal"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            {/* Personal Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              <Link to="/tasks">
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-accent-gold/10 rounded-xl">
                    <CheckSquare className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">8</p>
                  <p className="text-sm text-primary-500 font-medium">Pending Tasks</p>
                </div>
              </motion.div>
              </Link>

              <Link to="/meetings">
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-info/10 rounded-xl">
                    <Calendar className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">{loadingMeetings ? '...' : todayMeetings.length}</p>
                  <p className="text-sm text-primary-500 font-medium">Meetings Today</p>
                </div>
              </motion.div>
              </Link>

              <Link to="/jira">
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-error/20 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-error/10 rounded-xl">
                    <AlertTriangle className="w-5 h-5 text-status-error" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">{marvelTickets.length > 0 ? marvelTickets.length : priorityJiraTickets.length}</p>
                  <p className="text-sm text-primary-500 font-medium">Marvels Jira</p>
                </div>
              </motion.div>
              </Link>

              <Link to="/reminders">
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-success/10 rounded-xl">
                    <Bell className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">5</p>
                  <p className="text-sm text-primary-500 font-medium">Reminders</p>
                </div>
              </motion.div>
              </Link>
            </div>

          {/* Premium Quick Access */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/notes">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-accent-gold/10 rounded-xl">
                    <StickyNote className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">My Notes</h4>
                <p className="text-xs text-primary-500">12 notes</p>
              </motion.div>
            </Link>

            <Link to="/meetings">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-info/10 rounded-xl">
                    <Calendar className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Meetings</h4>
                <p className="text-xs text-primary-500">{todayMeetings.length} today</p>
              </motion.div>
            </Link>

            <Link to="/reminders">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-success/10 rounded-xl">
                    <Bell className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-success transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Reminders</h4>
                <p className="text-xs text-primary-500">5 upcoming</p>
              </motion.div>
            </Link>
          </div>

          {/* Engineering Quick Access in Logical Order */}
          <div
            draggable
            onDragStart={(e) => handleSectionDragStart(e, 'engineering')}
            onDragOver={handleSectionDragOver}
            onDrop={(e) => handleSectionDrop(e, 'engineering')}
            className={`bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 shadow-sm overflow-hidden transition-all duration-300 ${
              draggedSection === 'engineering' ? 'opacity-40 scale-95' : 'opacity-100 hover:shadow-lg hover:border-teams-purple/30'
            }`}
          >
            <div className="flex items-start justify-between p-8 hover:bg-primary-50/30 transition-all duration-200 group">
              <div
                className="flex items-start gap-4 flex-1 cursor-pointer"
                onClick={() => setIsEngineeringResourcesExpanded(!isEngineeringResourcesExpanded)}
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing mt-1">
                  <GripVertical className="w-5 h-5 text-teams-purple/60" strokeWidth={2} />
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                      Engineering Resources
                    </h3>
                    {isEngineeringResourcesExpanded ? (
                      <ChevronUp className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-sm text-primary-500 font-light">
                    Quick access to your engineering tools
                  </p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  togglePin('engineering');
                }}
                className={`p-2.5 rounded-lg transition-all duration-200 hover:bg-white hover:shadow-sm ${
                  pinnedSections.includes('engineering')
                    ? 'bg-teams-purple/10 text-teams-purple shadow-sm'
                    : 'text-gray-400 hover:text-teams-purple'
                }`}
                title={pinnedSections.includes('engineering') ? 'Pinned to Top' : 'Pin to Top'}
              >
                <Pin className={`w-5 h-5 transition-transform ${pinnedSections.includes('engineering') ? 'rotate-45' : ''}`} strokeWidth={2} />
              </button>
            </div>

            <AnimatePresence>
              {isEngineeringResourcesExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8">
                    {/* GitHub Repos */}
                    {githubError ? (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <div className="flex items-start gap-3">
                          <Github className="w-5 h-5 text-red-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-red-900 mb-1">Configure GitHub</p>
                            <p className="text-xs text-red-700 mb-2">{githubError}</p>
                            <Link to="/github/config" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline">
                              Setup GitHub →
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : githubRepos.length > 0 && (
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-2">
                            <Github className="w-4 h-4" />
                            Sephora-US-MarTechData Repositories ({githubRepos.filter(repo => repo.name.toLowerCase().includes(repoSearchTerm.toLowerCase()) || repo.description?.toLowerCase().includes(repoSearchTerm.toLowerCase())).length})
                          </h4>
                          <input
                            type="text"
                            placeholder="Search repositories..."
                            value={repoSearchTerm}
                            onChange={(e) => setRepoSearchTerm(e.target.value)}
                            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none w-64"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {githubRepos
                            .filter(repo =>
                              repo.name.toLowerCase().includes(repoSearchTerm.toLowerCase()) ||
                              repo.description?.toLowerCase().includes(repoSearchTerm.toLowerCase())
                            )
                            .slice(0, 6)
                            .map((repo: any) => (
                              <RepoCard
                                key={repo.name}
                                repo={repo}
                                isPinned={pinnedSections.includes(`repo-${repo.name}`)}
                                onPin={() => togglePin(`repo-${repo.name}`)}
                              />
                            ))}
                        </div>
                        {githubRepos.length > 6 && (
                          <div className="mt-4 text-center">
                            <Link
                              to="/quality"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-teams-purple/10 text-teams-purple rounded-lg hover:bg-teams-purple hover:text-white transition-all font-medium text-sm"
                            >
                              View All {githubRepos.length} Repositories
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <Link to="/incidents">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-status-error/20 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-status-error/10 rounded-xl">
                      <AlertTriangle className="w-5 h-5 text-status-error" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-error transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Active Issues</h4>
                  <p className="text-xs text-primary-500">{metrics?.active_incidents || 2} incidents</p>
                </motion.div>
              </Link>

              <Link to="/quality">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-quality-good/10 rounded-xl">
                      <TrendingUp className="w-5 h-5 text-quality-good" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-quality-good transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Code Quality</h4>
                  <p className="text-xs text-primary-500">12 projects</p>
                </motion.div>
              </Link>

              <Link to="/code-review">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-accent-gold/10 rounded-xl">
                      <Code className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Code Review</h4>
                  <p className="text-xs text-primary-500">4 suggestions</p>
                </motion.div>
              </Link>

              <Link to="/documents">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-status-info/10 rounded-xl">
                      <Briefcase className="w-5 h-5 text-status-info" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Documentation</h4>
                  <p className="text-xs text-primary-500">3 docs synced</p>
                </motion.div>
              </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Premium Priority Jira Section */}
          <div
            draggable
            onDragStart={(e) => handleSectionDragStart(e, 'priority')}
            onDragOver={handleSectionDragOver}
            onDrop={(e) => handleSectionDrop(e, 'priority')}
            className={`bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 shadow-sm overflow-hidden transition-all duration-300 ${
              draggedSection === 'priority' ? 'opacity-40 scale-95' : 'opacity-100 hover:shadow-lg hover:border-teams-purple/30'
            }`}
          >
            <div
              className="flex items-start justify-between p-8 cursor-pointer hover:bg-primary-50/30 transition-all duration-200 group"
              onClick={() => setIsPriorityActionsExpanded(!isPriorityActionsExpanded)}
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing mt-1">
                  <GripVertical className="w-5 h-5 text-teams-purple/60" strokeWidth={2} />
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                      Marvels Team - Jira Tickets
                    </h3>
                    {isPriorityActionsExpanded ? (
                      <ChevronUp className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-sm text-primary-500 font-light">
                    Live from jira.sephora.com • PDE Board 1590 • P13N-MARVELS
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-status-success/10 rounded-full">
                <div className="w-1.5 h-1.5 bg-status-success rounded-full animate-pulse" />
                <span className="text-xs font-medium text-status-success">Live</span>
              </div>
            </div>

            <AnimatePresence>
              {isPriorityActionsExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8 space-y-3">
              {/* Display real marvel tickets if available, otherwise show dummy tickets */}
              {(marvelTickets.length > 0 ? marvelTickets : priorityJiraTickets).map((ticket, index) => {
                const analysis = ticketAnalysis[ticket.key];
                const isExpanded = expandedTicket === ticket.key;
                const isLoading = loadingAnalysis === ticket.key;

                return (
                  <motion.div
                    key={ticket.key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.4 }}
                    className="bg-white/80 border border-primary-100/50 rounded-xl overflow-hidden hover:border-accent-gold/30 hover:shadow-md transition-all"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          {/* Header */}
                          <div className="flex items-center gap-3 flex-wrap">
                            <a
                              href={ticket.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-semibold text-accent-gold hover:text-sephora-black transition-colors"
                            >
                              {ticket.key}
                            </a>
                            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority}
                            </span>
                            <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 rounded-lg text-xs font-medium">
                              {ticket.status}
                            </span>
                            {analysis && (
                              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getComplexityColor(analysis.complexity)}`}>
                                {analysis.complexity} Complexity
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h4 className="font-medium text-sephora-black text-base leading-snug">
                            {ticket.summary}
                          </h4>

                          {/* Meta Info */}
                          <div className="flex items-center gap-5 text-xs text-primary-500 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" strokeWidth={2} />
                              <span className="font-medium">{ticket.assignee}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>{formatTimeAgo(ticket.created)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>Updated {new Date(ticket.updated || ticket.dueDate || ticket.created).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                            </div>
                            {analysis && (
                              <>
                                <div className="flex items-center gap-1.5">
                                  <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} />
                                  <span className="font-semibold">{analysis.estimated_story_points} pts</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                                  <span className="font-semibold">{analysis.estimated_eta}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => getAIAnalysis(ticket)}
                            disabled={isLoading}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                              analysis
                                ? 'bg-accent-gold/10 text-accent-gold border border-accent-gold/30 hover:bg-accent-gold hover:text-sephora-black'
                                : 'bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black hover:shadow-lg'
                            }`}
                          >
                            {isLoading ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-sephora-black/30 border-t-sephora-black rounded-full animate-spin" />
                                <span>Analyzing...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" strokeWidth={2.5} />
                                <span>{analysis ? (isExpanded ? 'Hide' : 'Show') + ' AI Insights' : 'Get AI Insights'}</span>
                              </>
                            )}
                          </button>
                          <a
                            href={ticket.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-sephora-black text-white rounded-xl text-xs font-semibold hover:bg-accent-gold hover:text-sephora-black transition-all flex items-center gap-2"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* AI Analysis Section */}
                    <AnimatePresence>
                      {isExpanded && analysis && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-t border-primary-100/50 bg-gradient-to-br from-accent-gold/5 to-transparent"
                        >
                          <div className="p-5 space-y-5">
                            {/* Overview Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                                <div className="flex items-center gap-2 mb-2">
                                  <TrendingDown className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                                  <span className="text-xs font-medium text-primary-500">Story Points</span>
                                </div>
                                <p className="text-2xl font-semibold text-sephora-black">{analysis.estimated_story_points}</p>
                                <p className="text-xs text-primary-500 mt-1">Fibonacci scale</p>
                              </div>

                              <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                                <div className="flex items-center gap-2 mb-2">
                                  <Clock className="w-4 h-4 text-status-info" strokeWidth={2} />
                                  <span className="text-xs font-medium text-primary-500">Estimated ETA</span>
                                </div>
                                <p className="text-2xl font-semibold text-sephora-black">{analysis.estimated_eta}</p>
                                <p className="text-xs text-primary-500 mt-1">Confidence: {analysis.confidence}</p>
                              </div>

                              <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                                <div className="flex items-center gap-2 mb-2">
                                  <GitBranch className="w-4 h-4 text-status-success" strokeWidth={2} />
                                  <span className="text-xs font-medium text-primary-500">Repository</span>
                                </div>
                                {analysis.repo_link ? (
                                  <a
                                    href={analysis.repo_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-medium text-accent-gold hover:text-sephora-black transition-colors flex items-center gap-1 mt-1"
                                  >
                                    <span className="truncate">View Repo</span>
                                    <ExternalLink className="w-3 h-3" strokeWidth={2} />
                                  </a>
                                ) : (
                                  <p className="text-xs text-primary-400 mt-1">No repo link found</p>
                                )}
                              </div>
                            </div>

                            {/* Suggestions */}
                            <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                              <div className="flex items-center gap-2 mb-3">
                                <Lightbulb className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                                <h5 className="text-sm font-semibold text-sephora-black">AI Suggestions</h5>
                              </div>
                              <ul className="space-y-2">
                                {analysis.suggestions.map((suggestion, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-primary-700">
                                    <span className="text-accent-gold mt-0.5">•</span>
                                    <span>{suggestion}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Technical Breakdown */}
                            <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                              <div className="flex items-center gap-2 mb-3">
                                <Code className="w-4 h-4 text-status-info" strokeWidth={2} />
                                <h5 className="text-sm font-semibold text-sephora-black">Technical Breakdown</h5>
                              </div>
                              <ul className="space-y-2">
                                {analysis.technical_breakdown.map((step, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-primary-700">
                                    <span className="px-1.5 py-0.5 bg-status-info/10 text-status-info rounded text-xs font-semibold min-w-[20px] text-center">
                                      {idx + 1}
                                    </span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Potential Challenges */}
                            {analysis.potential_challenges.length > 0 && (
                              <div className="bg-white/80 rounded-lg p-4 border border-status-warning/20">
                                <div className="flex items-center gap-2 mb-3">
                                  <AlertCircle className="w-4 h-4 text-status-warning" strokeWidth={2} />
                                  <h5 className="text-sm font-semibold text-sephora-black">Potential Challenges</h5>
                                </div>
                                <ul className="space-y-2">
                                  {analysis.potential_challenges.map((challenge, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-xs text-primary-700">
                                      <span className="text-status-warning mt-0.5">⚠</span>
                                      <span>{challenge}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}

              {priorityJiraTickets.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-primary-400" strokeWidth={2} />
                  </div>
                  <p className="text-primary-600 font-medium mb-1">All clear</p>
                  <p className="text-sm text-primary-400">
                    No priority tickets at the moment
                  </p>
                </div>
              )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

          {/* Premium Sprint Goals */}
          <div
            draggable
            onDragStart={(e) => handleSectionDragStart(e, 'sprint')}
            onDragOver={handleSectionDragOver}
            onDrop={(e) => handleSectionDrop(e, 'sprint')}
            className={`bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 shadow-sm overflow-hidden transition-all duration-300 ${
              draggedSection === 'sprint' ? 'opacity-40 scale-95' : 'opacity-100 hover:shadow-lg hover:border-teams-purple/30'
            }`}
          >
            <div
              className="flex items-center justify-between p-8 cursor-pointer hover:bg-primary-50/30 transition-all duration-200 group"
              onClick={() => setIsSprintProgressExpanded(!isSprintProgressExpanded)}
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing mt-1">
                  <GripVertical className="w-5 h-5 text-teams-purple/60" strokeWidth={2} />
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                      Sprint Progress
                    </h3>
                    {isSprintProgressExpanded ? (
                      <ChevronUp className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-sm text-primary-500 font-light">
                    Current sprint objectives
                  </p>
                </div>
              </div>
              <Link
                to="/tasks"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 px-4 py-2 bg-sephora-black text-white rounded-xl text-xs font-semibold hover:bg-accent-gold hover:text-sephora-black transition-all"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </Link>
            </div>

            <AnimatePresence>
              {isSprintProgressExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Complete API refactoring</span>
                  <span className="text-sm font-semibold text-accent-gold">75%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '75%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Implement new authentication</span>
                  <span className="text-sm font-semibold text-status-info">45%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '45%' }}
                    transition={{ duration: 1, delay: 0.1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-info rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Write technical documentation</span>
                  <span className="text-sm font-semibold text-status-success">90%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '90%' }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-success rounded-full"
                  />
                </div>
              </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sephora Quick Links */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <div className="space-y-1 mb-6">
              <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                Sephora Quick Links
              </h3>
              <p className="text-sm text-primary-500 font-light">
                Access your essential Sephora tools and resources
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[
                { name: 'Day Force', url: 'https://dayforce.sephora.com', icon: Calendar, color: 'accent-gold' },
                { name: 'My Sephora Learning (FSC)', url: 'https://learning.sephora.com', icon: Lightbulb, color: 'status-info' },
                { name: 'My Sephora Career', url: 'https://career.sephora.com', icon: TrendingUp, color: 'status-success' },
                { name: 'Ben IQ', url: 'https://beniq.sephora.com', icon: BarChart3, color: 'accent-gold' },
                { name: 'iCare', url: 'https://icare.sephora.com', icon: Activity, color: 'status-info' },
                { name: 'Benevity', url: 'https://benevity.sephora.com', icon: Sparkles, color: 'status-success' },
                { name: 'Box', url: 'https://box.sephora.com', icon: Briefcase, color: 'accent-gold' },
                { name: 'Sephora Service Portal', url: 'https://serviceportal.sephora.com', icon: Settings, color: 'status-info' },
                { name: 'People Search', url: 'https://peoplesearch.sephora.com', icon: Users, color: 'status-success' },
              ].map((link, idx) => {
                const Icon = link.icon;
                return (
                  <motion.a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.3 }}
                    className="bg-white/80 backdrop-blur-xl rounded-xl p-5 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2.5 bg-${link.color}/10 rounded-lg`}>
                        <Icon className={`w-5 h-5 text-${link.color}`} strokeWidth={2} />
                      </div>
                      <ExternalLink className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                    </div>
                    <h4 className="font-semibold text-sephora-black text-sm group-hover:text-accent-gold transition-colors">
                      {link.name}
                    </h4>
                  </motion.a>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

        {activeRole === 'dev' && (
          <motion.div
            key="dev"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            {/* Dev Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-warning/10 rounded-xl">
                    <GitBranch className="w-5 h-5 text-status-warning" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">5</p>
                  <p className="text-sm text-primary-500 font-medium">Open PRs</p>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-info/10 rounded-xl">
                    <Code className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">12</p>
                  <p className="text-sm text-primary-500 font-medium">Code Reviews</p>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-error/20 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-error/10 rounded-xl">
                    <AlertTriangle className="w-5 h-5 text-status-error" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">{priorityJiraTickets.length}</p>
                  <p className="text-sm text-primary-500 font-medium">Marvels Tickets</p>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 bg-status-success/10 rounded-xl">
                    <TrendingUp className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
                </div>
                <div className="space-y-1">
                  <p className="text-4xl font-semibold tracking-tight text-sephora-black">23</p>
                  <p className="text-sm text-primary-500 font-medium">Commits Today</p>
                </div>
              </motion.div>
            </div>

          {/* Premium Quick Access */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/notes">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-accent-gold/10 rounded-xl">
                    <StickyNote className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">My Notes</h4>
                <p className="text-xs text-primary-500">12 notes</p>
              </motion.div>
            </Link>

            <Link to="/meetings">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-info/10 rounded-xl">
                    <Calendar className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Meetings</h4>
                <p className="text-xs text-primary-500">{todayMeetings.length} today</p>
              </motion.div>
            </Link>

            <Link to="/reminders">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-success/10 rounded-xl">
                    <Bell className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-success transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Reminders</h4>
                <p className="text-xs text-primary-500">5 upcoming</p>
              </motion.div>
            </Link>
          </div>

          {/* Premium Priority Jira Section */}
          <div
            draggable
            onDragStart={(e) => handleSectionDragStart(e, 'priority')}
            onDragOver={handleSectionDragOver}
            onDrop={(e) => handleSectionDrop(e, 'priority')}
            className={`bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 shadow-sm overflow-hidden transition-all duration-300 ${
              draggedSection === 'priority' ? 'opacity-40 scale-95' : 'opacity-100 hover:shadow-lg hover:border-teams-purple/30'
            }`}
          >
            <div
              className="flex items-start justify-between p-8 cursor-pointer hover:bg-primary-50/30 transition-all duration-200 group"
              onClick={() => setIsPriorityActionsExpanded(!isPriorityActionsExpanded)}
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing mt-1">
                  <GripVertical className="w-5 h-5 text-teams-purple/60" strokeWidth={2} />
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                      Marvels Team - Jira Tickets
                    </h3>
                    {isPriorityActionsExpanded ? (
                      <ChevronUp className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-sm text-primary-500 font-light">
                    Live from jira.sephora.com • PDE Board 1590 • P13N-MARVELS
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-status-success/10 rounded-full">
                <div className="w-1.5 h-1.5 bg-status-success rounded-full animate-pulse" />
                <span className="text-xs font-medium text-status-success">Live</span>
              </div>
            </div>

            <AnimatePresence>
              {isPriorityActionsExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8 space-y-3">
              {/* Display real marvel tickets if available, otherwise show dummy tickets */}
              {(marvelTickets.length > 0 ? marvelTickets : priorityJiraTickets).map((ticket, index) => {
                const analysis = ticketAnalysis[ticket.key];
                const isExpanded = expandedTicket === ticket.key;
                const isLoading = loadingAnalysis === ticket.key;

                return (
                  <motion.div
                    key={ticket.key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.4 }}
                    className="bg-white/80 border border-primary-100/50 rounded-xl overflow-hidden hover:border-accent-gold/30 hover:shadow-md transition-all"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          {/* Header */}
                          <div className="flex items-center gap-3 flex-wrap">
                            <a
                              href={ticket.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-semibold text-accent-gold hover:text-sephora-black transition-colors"
                            >
                              {ticket.key}
                            </a>
                            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority}
                            </span>
                            <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 rounded-lg text-xs font-medium">
                              {ticket.status}
                            </span>
                            {analysis && (
                              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getComplexityColor(analysis.complexity)}`}>
                                {analysis.complexity} Complexity
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h4 className="font-medium text-sephora-black text-base leading-snug">
                            {ticket.summary}
                          </h4>

                          {/* Meta Info */}
                          <div className="flex items-center gap-5 text-xs text-primary-500 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" strokeWidth={2} />
                              <span className="font-medium">{ticket.assignee}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>{formatTimeAgo(ticket.created)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>Updated {new Date(ticket.updated || ticket.dueDate || ticket.created).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                            </div>
                            {analysis && (
                              <>
                                <div className="flex items-center gap-1.5">
                                  <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} />
                                  <span className="font-semibold">{analysis.estimated_story_points} pts</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                                  <span className="font-semibold">{analysis.estimated_eta}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => getAIAnalysis(ticket)}
                            disabled={isLoading}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                              analysis
                                ? 'bg-accent-gold/10 text-accent-gold border border-accent-gold/30 hover:bg-accent-gold hover:text-sephora-black'
                                : 'bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black hover:shadow-lg'
                            }`}
                          >
                            {isLoading ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-sephora-black/30 border-t-sephora-black rounded-full animate-spin" />
                                <span>Analyzing...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" strokeWidth={2.5} />
                                <span>{analysis ? (isExpanded ? 'Hide' : 'Show') + ' AI Insights' : 'Get AI Insights'}</span>
                              </>
                            )}
                          </button>
                          <a
                            href={ticket.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-sephora-black text-white rounded-xl text-xs font-semibold hover:bg-accent-gold hover:text-sephora-black transition-all flex items-center gap-2"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* AI Analysis Section */}
                    <AnimatePresence>
                      {isExpanded && analysis && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-t border-primary-100/50 bg-gradient-to-br from-accent-gold/5 to-transparent"
                        >
                          <div className="p-5 space-y-5">
                            {/* Overview Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                                <div className="flex items-center gap-2 mb-2">
                                  <TrendingDown className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                                  <span className="text-xs font-medium text-primary-500">Story Points</span>
                                </div>
                                <p className="text-2xl font-semibold text-sephora-black">{analysis.estimated_story_points}</p>
                                <p className="text-xs text-primary-500 mt-1">Fibonacci scale</p>
                              </div>

                              <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                                <div className="flex items-center gap-2 mb-2">
                                  <Clock className="w-4 h-4 text-status-info" strokeWidth={2} />
                                  <span className="text-xs font-medium text-primary-500">Estimated ETA</span>
                                </div>
                                <p className="text-2xl font-semibold text-sephora-black">{analysis.estimated_eta}</p>
                                <p className="text-xs text-primary-500 mt-1">Confidence: {analysis.confidence}</p>
                              </div>

                              <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                                <div className="flex items-center gap-2 mb-2">
                                  <GitBranch className="w-4 h-4 text-status-success" strokeWidth={2} />
                                  <span className="text-xs font-medium text-primary-500">Repository</span>
                                </div>
                                {analysis.repo_link ? (
                                  <a
                                    href={analysis.repo_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-medium text-accent-gold hover:text-sephora-black transition-colors flex items-center gap-1 mt-1"
                                  >
                                    <span className="truncate">View Repo</span>
                                    <ExternalLink className="w-3 h-3" strokeWidth={2} />
                                  </a>
                                ) : (
                                  <p className="text-xs text-primary-400 mt-1">No repo link found</p>
                                )}
                              </div>
                            </div>

                            {/* Suggestions */}
                            <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                              <div className="flex items-center gap-2 mb-3">
                                <Lightbulb className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                                <h5 className="text-sm font-semibold text-sephora-black">AI Suggestions</h5>
                              </div>
                              <ul className="space-y-2">
                                {analysis.suggestions.map((suggestion, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-primary-700">
                                    <span className="text-accent-gold mt-0.5">•</span>
                                    <span>{suggestion}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Technical Breakdown */}
                            <div className="bg-white/80 rounded-lg p-4 border border-primary-100/50">
                              <div className="flex items-center gap-2 mb-3">
                                <Code className="w-4 h-4 text-status-info" strokeWidth={2} />
                                <h5 className="text-sm font-semibold text-sephora-black">Technical Breakdown</h5>
                              </div>
                              <ul className="space-y-2">
                                {analysis.technical_breakdown.map((step, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-primary-700">
                                    <span className="px-1.5 py-0.5 bg-status-info/10 text-status-info rounded text-xs font-semibold min-w-[20px] text-center">
                                      {idx + 1}
                                    </span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Potential Challenges */}
                            {analysis.potential_challenges.length > 0 && (
                              <div className="bg-white/80 rounded-lg p-4 border border-status-warning/20">
                                <div className="flex items-center gap-2 mb-3">
                                  <AlertCircle className="w-4 h-4 text-status-warning" strokeWidth={2} />
                                  <h5 className="text-sm font-semibold text-sephora-black">Potential Challenges</h5>
                                </div>
                                <ul className="space-y-2">
                                  {analysis.potential_challenges.map((challenge, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-xs text-primary-700">
                                      <span className="text-status-warning mt-0.5">⚠</span>
                                      <span>{challenge}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}

              {priorityJiraTickets.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-primary-400" strokeWidth={2} />
                  </div>
                  <p className="text-primary-600 font-medium mb-1">All clear</p>
                  <p className="text-sm text-primary-400">
                    No priority tickets at the moment
                  </p>
                </div>
              )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

          {/* Premium Sprint Goals */}
          <div
            draggable
            onDragStart={(e) => handleSectionDragStart(e, 'sprint')}
            onDragOver={handleSectionDragOver}
            onDrop={(e) => handleSectionDrop(e, 'sprint')}
            className={`bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 shadow-sm overflow-hidden transition-all duration-300 ${
              draggedSection === 'sprint' ? 'opacity-40 scale-95' : 'opacity-100 hover:shadow-lg hover:border-teams-purple/30'
            }`}
          >
            <div
              className="flex items-center justify-between p-8 cursor-pointer hover:bg-primary-50/30 transition-all duration-200 group"
              onClick={() => setIsSprintProgressExpanded(!isSprintProgressExpanded)}
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing mt-1">
                  <GripVertical className="w-5 h-5 text-teams-purple/60" strokeWidth={2} />
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                      Sprint Progress
                    </h3>
                    {isSprintProgressExpanded ? (
                      <ChevronUp className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-primary-400 transition-transform" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-sm text-primary-500 font-light">
                    Current sprint objectives
                  </p>
                </div>
              </div>
              <Link
                to="/tasks"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 px-4 py-2 bg-sephora-black text-white rounded-xl text-xs font-semibold hover:bg-accent-gold hover:text-sephora-black transition-all"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </Link>
            </div>

            <AnimatePresence>
              {isSprintProgressExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Complete API refactoring</span>
                  <span className="text-sm font-semibold text-accent-gold">75%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '75%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Implement new authentication</span>
                  <span className="text-sm font-semibold text-status-info">45%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '45%' }}
                    transition={{ duration: 1, delay: 0.1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-info rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Write technical documentation</span>
                  <span className="text-sm font-semibold text-status-success">90%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '90%' }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-success rounded-full"
                  />
                </div>
              </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Engineering Resources */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 shadow-sm overflow-hidden">
            <div
              className="flex items-start justify-between p-8 cursor-pointer hover:bg-primary-50/30 transition-colors"
              onClick={() => setIsEngineeringResourcesExpanded(!isEngineeringResourcesExpanded)}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                    Engineering Resources
                  </h3>
                  {isEngineeringResourcesExpanded ? (
                    <ChevronUp className="w-5 h-5 text-primary-400" strokeWidth={2} />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-primary-400" strokeWidth={2} />
                  )}
                </div>
                <p className="text-sm text-primary-500 font-light">
                  Quick access to your engineering tools
                </p>
              </div>
            </div>

            <AnimatePresence>
              {isEngineeringResourcesExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-8 pb-8">
                    {/* GitHub Repos */}
                    {githubError ? (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <div className="flex items-start gap-3">
                          <Github className="w-5 h-5 text-red-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-red-900 mb-1">Configure GitHub</p>
                            <p className="text-xs text-red-700 mb-2">{githubError}</p>
                            <Link to="/github/config" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline">
                              Setup GitHub →
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : githubRepos.length > 0 && (
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-2">
                            <Github className="w-4 h-4" />
                            Sephora-US-MarTechData Repositories ({githubRepos.filter(repo => repo.name.toLowerCase().includes(repoSearchTerm.toLowerCase()) || repo.description?.toLowerCase().includes(repoSearchTerm.toLowerCase())).length})
                          </h4>
                          <input
                            type="text"
                            placeholder="Search repositories..."
                            value={repoSearchTerm}
                            onChange={(e) => setRepoSearchTerm(e.target.value)}
                            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none w-64"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {githubRepos
                            .filter(repo =>
                              repo.name.toLowerCase().includes(repoSearchTerm.toLowerCase()) ||
                              repo.description?.toLowerCase().includes(repoSearchTerm.toLowerCase())
                            )
                            .slice(0, 6)
                            .map((repo: any) => (
                              <RepoCard
                                key={repo.name}
                                repo={repo}
                                isPinned={pinnedSections.includes(`repo-${repo.name}`)}
                                onPin={() => togglePin(`repo-${repo.name}`)}
                              />
                            ))}
                        </div>
                        {githubRepos.length > 6 && (
                          <div className="mt-4 text-center">
                            <Link
                              to="/quality"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-teams-purple/10 text-teams-purple rounded-lg hover:bg-teams-purple hover:text-white transition-all font-medium text-sm"
                            >
                              View All {githubRepos.length} Repositories
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <Link to="/incidents">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-status-error/20 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-status-error/10 rounded-xl">
                      <AlertTriangle className="w-5 h-5 text-status-error" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-error transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Active Issues</h4>
                  <p className="text-xs text-primary-500">{metrics?.active_incidents || 2} incidents</p>
                </motion.div>
              </Link>

              <Link to="/quality">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-quality-good/10 rounded-xl">
                      <TrendingUp className="w-5 h-5 text-quality-good" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-quality-good transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Code Quality</h4>
                  <p className="text-xs text-primary-500">12 projects</p>
                </motion.div>
              </Link>

              <Link to="/code-review">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-accent-gold/10 rounded-xl">
                      <Code className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Code Review</h4>
                  <p className="text-xs text-primary-500">4 suggestions</p>
                </motion.div>
              </Link>

              <Link to="/documents">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-status-info/10 rounded-xl">
                      <Briefcase className="w-5 h-5 text-status-info" strokeWidth={2} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-sephora-black mb-1">Documentation</h4>
                  <p className="text-xs text-primary-500">3 docs synced</p>
                </motion.div>
              </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* QA Dashboard */}
      {activeRole === 'qa' && (
        <motion.div
          key="qa"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* QA Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-error/20 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-error/10 rounded-xl">
                  <Bug className="w-5 h-5 text-status-error" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">18</p>
                <p className="text-sm text-primary-500 font-medium">Active Bugs</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-success/10 rounded-xl">
                  <BarChart3 className="w-5 h-5 text-status-success" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">87%</p>
                <p className="text-sm text-primary-500 font-medium">Test Coverage</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-warning/20 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-warning/10 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-status-warning" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">7</p>
                <p className="text-sm text-primary-500 font-medium">Failed Tests</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-info/10 rounded-xl">
                  <Zap className="w-5 h-5 text-status-info" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">92%</p>
                <p className="text-sm text-primary-500 font-medium">Automation Rate</p>
              </div>
            </motion.div>
          </div>

          {/* Premium Quick Access */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/notes">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-accent-gold/10 rounded-xl">
                    <StickyNote className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">My Notes</h4>
                <p className="text-xs text-primary-500">12 notes</p>
              </motion.div>
            </Link>

            <Link to="/meetings">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-info/10 rounded-xl">
                    <Calendar className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Meetings</h4>
                <p className="text-xs text-primary-500">{todayMeetings.length} today</p>
              </motion.div>
            </Link>

            <Link to="/reminders">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-success/10 rounded-xl">
                    <Bell className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-success transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Reminders</h4>
                <p className="text-xs text-primary-500">5 upcoming</p>
              </motion.div>
            </Link>
          </div>

          {/* Test Results Section */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                  Test Execution Results
                </h3>
                <p className="text-sm text-primary-500 font-light">
                  Latest test run • 2 hours ago
                </p>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-status-success/10 rounded-full">
                <div className="w-1.5 h-1.5 bg-status-success rounded-full animate-pulse" />
                <span className="text-xs font-medium text-status-success">Passing</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-status-success/10 rounded-lg">
                      <CheckSquare className="w-4 h-4 text-status-success" strokeWidth={2} />
                    </div>
                    <span className="text-sm font-medium text-sephora-black">Passed Tests</span>
                  </div>
                  <span className="text-sm font-semibold text-status-success">1,247 / 1,254</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '99.4%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-success rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-status-error/10 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-status-error" strokeWidth={2} />
                    </div>
                    <span className="text-sm font-medium text-sephora-black">Failed Tests</span>
                  </div>
                  <span className="text-sm font-semibold text-status-error">7 / 1,254</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '0.6%' }}
                    transition={{ duration: 1, delay: 0.1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-error rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Product Dashboard */}
      {activeRole === 'product' && (
        <motion.div
          key="product"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* Product Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-accent-gold/10 rounded-xl">
                  <Sparkles className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">12</p>
                <p className="text-sm text-primary-500 font-medium">Active Features</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-info/10 rounded-xl">
                  <Target className="w-5 h-5 text-status-info" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">27</p>
                <p className="text-sm text-primary-500 font-medium">Roadmap Items</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-success/10 rounded-xl">
                  <Users className="w-5 h-5 text-status-success" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">143</p>
                <p className="text-sm text-primary-500 font-medium">User Feedback</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-warning/10 rounded-xl">
                  <Flame className="w-5 h-5 text-status-warning" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">8/12</p>
                <p className="text-sm text-primary-500 font-medium">OKRs On Track</p>
              </div>
            </motion.div>
          </div>

          {/* Premium Quick Access */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/notes">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-accent-gold/10 rounded-xl">
                    <StickyNote className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">My Notes</h4>
                <p className="text-xs text-primary-500">12 notes</p>
              </motion.div>
            </Link>

            <Link to="/meetings">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-info/10 rounded-xl">
                    <Calendar className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Meetings</h4>
                <p className="text-xs text-primary-500">{todayMeetings.length} today</p>
              </motion.div>
            </Link>

            <Link to="/reminders">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-success/10 rounded-xl">
                    <Bell className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-success transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Reminders</h4>
                <p className="text-xs text-primary-500">5 upcoming</p>
              </motion.div>
            </Link>
          </div>

          {/* Product Roadmap */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                  Feature Roadmap
                </h3>
                <p className="text-sm text-primary-500 font-light">
                  Q1 2026 Planning
                </p>
              </div>
              <Link
                to="/tasks"
                className="flex items-center gap-2 px-4 py-2 bg-sephora-black text-white rounded-xl text-xs font-semibold hover:bg-accent-gold hover:text-sephora-black transition-all"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </Link>
            </div>

            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 bg-accent-gold/10 text-accent-gold rounded-lg text-xs font-semibold">
                      In Progress
                    </span>
                    <span className="text-sm font-medium text-sephora-black">AI-Powered Recommendations</span>
                  </div>
                  <span className="text-sm font-semibold text-accent-gold">65%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '65%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 bg-status-info/10 text-status-info rounded-lg text-xs font-semibold">
                      Planning
                    </span>
                    <span className="text-sm font-medium text-sephora-black">Mobile App Enhancement</span>
                  </div>
                  <span className="text-sm font-semibold text-status-info">20%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '20%' }}
                    transition={{ duration: 1, delay: 0.1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-info rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 bg-status-success/10 text-status-success rounded-lg text-xs font-semibold">
                      Complete
                    </span>
                    <span className="text-sm font-medium text-sephora-black">Checkout Flow Optimization</span>
                  </div>
                  <span className="text-sm font-semibold text-status-success">100%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-status-success rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Manager Dashboard */}
      {activeRole === 'manager' && (
        <motion.div
          key="manager"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* Manager Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-success/10 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-status-success" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">38</p>
                <p className="text-sm text-primary-500 font-medium">Team Velocity</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-accent-gold/10 rounded-xl">
                  <Activity className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">92%</p>
                <p className="text-sm text-primary-500 font-medium">Sprint Health</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-warning/20 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-warning/10 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-status-warning" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">3</p>
                <p className="text-sm text-primary-500 font-medium">Blockers</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-info/10 rounded-xl">
                  <Users className="w-5 h-5 text-status-info" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">85%</p>
                <p className="text-sm text-primary-500 font-medium">Team Capacity</p>
              </div>
            </motion.div>
          </div>

          {/* Premium Quick Access */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/notes">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-accent-gold/10 rounded-xl">
                    <StickyNote className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-accent-gold transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">My Notes</h4>
                <p className="text-xs text-primary-500">12 notes</p>
              </motion.div>
            </Link>

            <Link to="/meetings">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-info/10 rounded-xl">
                    <Calendar className="w-5 h-5 text-status-info" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-info transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Meetings</h4>
                <p className="text-xs text-primary-500">{todayMeetings.length} today</p>
              </motion.div>
            </Link>

            <Link to="/reminders">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-status-success/10 rounded-xl">
                    <Bell className="w-5 h-5 text-status-success" strokeWidth={2} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-primary-400 group-hover:text-status-success transition-colors" strokeWidth={2} />
                </div>
                <h4 className="font-semibold text-sephora-black mb-1">Reminders</h4>
                <p className="text-xs text-primary-500">5 upcoming</p>
              </motion.div>
            </Link>
          </div>

          {/* Team Performance */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                  Team Performance
                </h3>
                <p className="text-sm text-primary-500 font-light">
                  Sprint 23 • Week 2 of 2
                </p>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-status-success/10 rounded-full">
                <div className="w-1.5 h-1.5 bg-status-success rounded-full animate-pulse" />
                <span className="text-xs font-medium text-status-success">On Track</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckSquare className="w-4 h-4 text-status-success" strokeWidth={2} />
                    <span className="text-xs font-medium text-primary-500">Completed Tasks</span>
                  </div>
                  <p className="text-3xl font-semibold text-sephora-black mb-1">24/35</p>
                  <p className="text-xs text-primary-500">68% complete</p>
                </div>

                <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-status-warning" strokeWidth={2} />
                    <span className="text-xs font-medium text-primary-500">Active Blockers</span>
                  </div>
                  <p className="text-3xl font-semibold text-sephora-black mb-1">3</p>
                  <p className="text-xs text-status-warning">Needs attention</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-sephora-black">Sprint Progress</span>
                  <span className="text-sm font-semibold text-accent-gold">68%</span>
                </div>
                <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '68%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* PJM Dashboard */}
      {activeRole === 'pjm' && (
        <motion.div
          key="pjm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* PJM Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-accent-gold/10 rounded-xl">
                  <Briefcase className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">5</p>
                <p className="text-sm text-primary-500 font-medium">Active Projects</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-success/10 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-status-success" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">89%</p>
                <p className="text-sm text-primary-500 font-medium">On-Time Delivery</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-warning/20 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-warning/10 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-status-warning" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">2</p>
                <p className="text-sm text-primary-500 font-medium">At Risk</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-info/10 rounded-xl">
                  <BarChart3 className="w-5 h-5 text-status-info" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">$2.3M</p>
                <p className="text-sm text-primary-500 font-medium">Budget Utilized</p>
              </div>
            </motion.div>
          </div>

          {/* Project Portfolio */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                  Project Portfolio
                </h3>
                <p className="text-sm text-primary-500 font-light">
                  Q1 2026 • 5 Active Projects
                </p>
              </div>
              <Link to="/config">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-4 py-2 bg-accent-gold/10 hover:bg-accent-gold/20 rounded-xl transition-all text-sm font-medium text-sephora-black"
                >
                  <span>Manage Projects</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </motion.button>
              </Link>
            </div>

            <div className="space-y-4">
              {[
                { name: 'AI Personalization Engine', status: 'On Track', progress: 75, team: 8, budget: 95 },
                { name: 'Mobile App Redesign', status: 'At Risk', progress: 45, team: 6, budget: 110 },
                { name: 'Payment Gateway Integration', status: 'On Track', progress: 90, team: 4, budget: 87 },
              ].map((project, idx) => (
                <div key={idx} className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sephora-black">{project.name}</h4>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      project.status === 'On Track'
                        ? 'bg-status-success/10 text-status-success'
                        : 'bg-status-warning/10 text-status-warning'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-primary-500 mb-1">Progress</p>
                      <p className="text-sm font-semibold text-sephora-black">{project.progress}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-primary-500 mb-1">Team Size</p>
                      <p className="text-sm font-semibold text-sephora-black">{project.team} members</p>
                    </div>
                    <div>
                      <p className="text-xs text-primary-500 mb-1">Budget</p>
                      <p className="text-sm font-semibold text-sephora-black">{project.budget}%</p>
                    </div>
                  </div>
                  <div className="relative w-full h-2 bg-primary-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resource Allocation */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <h3 className="text-2xl font-semibold tracking-tight text-sephora-black mb-6">
              Resource Allocation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-status-info" strokeWidth={2} />
                  <span className="text-xs font-medium text-primary-500">Team Allocation</span>
                </div>
                <p className="text-3xl font-semibold text-sephora-black mb-1">18/22</p>
                <p className="text-xs text-primary-500">Engineers allocated</p>
              </div>

              <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                  <span className="text-xs font-medium text-primary-500">Budget Status</span>
                </div>
                <p className="text-3xl font-semibold text-sephora-black mb-1">$2.3M</p>
                <p className="text-xs text-primary-500">of $3.2M utilized</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Producer Dashboard */}
      {activeRole === 'producer' && (
        <motion.div
          key="producer"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* Producer Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-accent-gold/10 rounded-xl">
                  <Activity className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">12</p>
                <p className="text-sm text-primary-500 font-medium">Active Releases</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-success/10 rounded-xl">
                  <CheckSquare className="w-5 h-5 text-status-success" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">94%</p>
                <p className="text-sm text-primary-500 font-medium">Deployment Success</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-status-warning/20 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-warning/10 rounded-xl">
                  <Flame className="w-5 h-5 text-status-warning" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">1</p>
                <p className="text-sm text-primary-500 font-medium">Hotfix in Progress</p>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-primary-100/50 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-status-info/10 rounded-xl">
                  <GitBranch className="w-5 h-5 text-status-info" strokeWidth={2} />
                </div>
                <ChevronRight className="w-4 h-4 text-primary-400" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-semibold tracking-tight text-sephora-black">28</p>
                <p className="text-sm text-primary-500 font-medium">PRs Ready</p>
              </div>
            </motion.div>
          </div>

          {/* Release Pipeline */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-2xl font-semibold tracking-tight text-sephora-black">
                  Release Pipeline
                </h3>
                <p className="text-sm text-primary-500 font-light">
                  Sprint 2026.06 • Code Freeze in 3 days
                </p>
              </div>
              <Link to="/trigger">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-4 py-2 bg-accent-gold/10 hover:bg-accent-gold/20 rounded-xl transition-all text-sm font-medium text-sephora-black"
                >
                  <span>View Pipeline</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </motion.button>
              </Link>
            </div>

            <div className="space-y-4">
              {[
                { env: 'Production', version: 'v2.4.1', status: 'Deployed', health: 'Healthy', uptime: '99.9%' },
                { env: 'Staging', version: 'v2.5.0-rc.2', status: 'Testing', health: 'Healthy', uptime: '99.5%' },
                { env: 'Development', version: 'v2.5.1-dev', status: 'Active', health: 'Healthy', uptime: '98.2%' },
              ].map((env, idx) => (
                <div key={idx} className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold text-sephora-black">{env.env}</h4>
                      <span className="text-xs px-3 py-1 rounded-full font-medium bg-primary-100 text-primary-600">
                        {env.version}
                      </span>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      env.health === 'Healthy'
                        ? 'bg-status-success/10 text-status-success'
                        : 'bg-status-warning/10 text-status-warning'
                    }`}>
                      {env.health}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-primary-500 mb-1">Status</p>
                      <p className="text-sm font-semibold text-sephora-black">{env.status}</p>
                    </div>
                    <div>
                      <p className="text-xs text-primary-500 mb-1">Uptime</p>
                      <p className="text-sm font-semibold text-sephora-black">{env.uptime}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deployment Metrics */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-primary-100/50 shadow-sm">
            <h3 className="text-2xl font-semibold tracking-tight text-sephora-black mb-6">
              Deployment Metrics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                  <span className="text-xs font-medium text-primary-500">Deploy Frequency</span>
                </div>
                <p className="text-3xl font-semibold text-sephora-black mb-1">8.2</p>
                <p className="text-xs text-primary-500">per week</p>
              </div>

              <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-status-info" strokeWidth={2} />
                  <span className="text-xs font-medium text-primary-500">Lead Time</span>
                </div>
                <p className="text-3xl font-semibold text-sephora-black mb-1">2.1</p>
                <p className="text-xs text-primary-500">hours average</p>
              </div>

              <div className="bg-white/80 rounded-xl p-5 border border-primary-100/50">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-status-success" strokeWidth={2} />
                  <span className="text-xs font-medium text-primary-500">Recovery Time</span>
                </div>
                <p className="text-3xl font-semibold text-sephora-black mb-1">45</p>
                <p className="text-xs text-primary-500">minutes average</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Customization Modal */}
      <AnimatePresence>
        {showCustomizationModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCustomizationModal(false)}
              className="fixed inset-0 bg-sephora-black/50 backdrop-blur-sm z-50"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg"
            >
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-primary-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-t-3xl px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                      <Settings className="w-5 h-5 text-sephora-black" strokeWidth={2.5} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sephora-black text-lg">Dashboard Settings</h3>
                      <p className="text-xs text-sephora-black/70">Customize your experience</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCustomizationModal(false)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-sephora-black" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-sephora-black mb-4">Visible Roles</h4>
                    <div className="space-y-2">
                      {[
                        { role: 'personal' as UserRole, label: 'Personal', icon: Home },
                        { role: 'dev' as UserRole, label: 'Developer', icon: Code },
                        { role: 'qa' as UserRole, label: 'QA', icon: CheckSquare },
                        { role: 'product' as UserRole, label: 'Product', icon: Target },
                        { role: 'manager' as UserRole, label: 'Manager', icon: User },
                        { role: 'pjm' as UserRole, label: 'PJM', icon: Briefcase },
                        { role: 'producer' as UserRole, label: 'Producer', icon: Activity },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <motion.button
                            key={item.role}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              setVisibleRoles((prev) => ({
                                ...prev,
                                [item.role]: !prev[item.role],
                              }))
                            }
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all ${
                              visibleRoles[item.role]
                                ? 'border-accent-gold bg-accent-gold/10'
                                : 'border-primary-200 bg-primary-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Icon
                                className={`w-5 h-5 ${
                                  visibleRoles[item.role] ? 'text-accent-gold' : 'text-primary-400'
                                }`}
                                strokeWidth={2}
                              />
                              <span
                                className={`font-medium ${
                                  visibleRoles[item.role]
                                    ? 'text-sephora-black'
                                    : 'text-primary-500'
                                }`}
                              >
                                {item.label}
                              </span>
                            </div>
                            {visibleRoles[item.role] ? (
                              <Eye className="w-5 h-5 text-accent-gold" strokeWidth={2} />
                            ) : (
                              <EyeOff className="w-5 h-5 text-primary-400" strokeWidth={2} />
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-4 border-t border-primary-200">
                    <button
                      onClick={() => setShowCustomizationModal(false)}
                      className="w-full py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold hover:shadow-lg rounded-xl transition-all font-semibold text-sephora-black"
                    >
                      Apply Settings
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
};
