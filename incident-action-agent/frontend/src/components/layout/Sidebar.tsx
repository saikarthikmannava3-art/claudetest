import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  StickyNote,
  Calendar,
  CheckSquare,
  FileCode,
  Link as LinkIcon,
  BarChart3,
  Settings,
  Sparkles,
  GitCompare,
  Bell,
  BookOpen,
  ExternalLink,
  Lightbulb,
  TrendingUp,
  Activity,
  Briefcase,
  Users,
  Star,
  GripVertical,
  Search,
  X as XIcon,
  Workflow,
  Presentation,
  Mail,
  MessageCircle,
  Video,
  Globe,
  Code,
  Database,
  FileText as FileTextIcon,
  HelpCircle,
  Moon,
  Sun,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

const defaultNavigation = [
  {
    section: 'Personal Assistant',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'My Notes', href: '/notes', icon: StickyNote },
      { name: 'Meetings', href: '/meetings', icon: Calendar },
      { name: 'Tasks & Todos', href: '/tasks', icon: CheckSquare },
      { name: 'Reminders', href: '/reminders', icon: Bell },
      { name: 'Quick Links', href: '/links', icon: LinkIcon },
    ],
    draggable: false,
    pinned: true,
    priority: 'high',
  },
  {
    section: 'Sprint Planning',
    items: [
      { name: 'Sprint Calendar', href: '/sprint-calendar', icon: Calendar },
      { name: 'Epic & WBS Planning', href: '/sprint-planning', icon: Workflow },
    ],
    draggable: false,
    priority: 'high',
  },
  {
    section: 'Code & Monitoring',
    items: [
      { name: 'Code Monitoring', href: '/code-monitoring', icon: Activity },
      { name: 'Code Quality', href: '/quality', icon: GitCompare },
      { name: 'Code Review', href: '/code-review', icon: FileCode },
    ],
    draggable: false,
    priority: 'high',
  },
  {
    section: 'Workflows',
    items: [
      { name: 'Workflow Templates', href: '/workflows', icon: Workflow },
      { name: 'Jira Integration', href: '/jira', icon: ExternalLink },
    ],
    draggable: false,
    priority: 'medium',
  },
  {
    section: 'Settings',
    items: [
      { name: 'AI Assistant', href: '/assistant', icon: Sparkles },
      { name: 'Configuration', href: '/config', icon: Settings },
    ],
    draggable: false,
    priority: 'low',
  }
];

export const Sidebar = () => {
  const location = useLocation();
  const { sidebarOpen, darkMode, toggleDarkMode } = useAppStore();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [navigation, setNavigation] = useState(defaultNavigation);
  const [draggedSection, setDraggedSection] = useState<number | null>(null);

  // Load favorites and navigation order from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sidebarFavorites');
    if (saved) {
      setFavorites(JSON.parse(saved));
    }

    const savedNavOrder = localStorage.getItem('sidebarNavOrder');
    if (savedNavOrder) {
      setNavigation(JSON.parse(savedNavOrder));
    }
  }, []);

  // Save favorites to localStorage
  const toggleFavorite = (itemName: string) => {
    const newFavorites = favorites.includes(itemName)
      ? favorites.filter(f => f !== itemName)
      : [...favorites, itemName];
    setFavorites(newFavorites);
    localStorage.setItem('sidebarFavorites', JSON.stringify(newFavorites));
    // Dispatch custom event for PinnedBar to update
    window.dispatchEvent(new Event('favoritesChanged'));
  };

  // Get all items as flat list for favorites section
  const allItems = navigation.flatMap(section =>
    section.items.map(item => ({ ...item, sectionName: section.section, isExternal: (section as any).external || false }))
  );

  const favoriteItems = allItems.filter(item => favorites.includes(item.name));

  const handleDragStart = (e: React.DragEvent, itemName: string) => {
    setDraggedItem(itemName);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetName: string) => {
    e.preventDefault();
    if (draggedItem && draggedItem !== targetName) {
      // Reorder favorites
      const newFavorites = [...favorites];
      const draggedIndex = newFavorites.indexOf(draggedItem);
      const targetIndex = newFavorites.indexOf(targetName);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        newFavorites.splice(draggedIndex, 1);
        newFavorites.splice(targetIndex, 0, draggedItem);
        setFavorites(newFavorites);
        localStorage.setItem('sidebarFavorites', JSON.stringify(newFavorites));
      }
    }
    setDraggedItem(null);
  };

  // Section drag handlers
  const handleSectionDragStart = (e: React.DragEvent, index: number) => {
    setDraggedSection(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSectionDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleSectionDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedSection !== null && draggedSection !== targetIndex) {
      const newNav = [...navigation];
      const draggedItem = newNav[draggedSection];

      // Only allow reordering draggable sections
      if (draggedItem.draggable && newNav[targetIndex].draggable) {
        newNav.splice(draggedSection, 1);
        newNav.splice(targetIndex, 0, draggedItem);
        setNavigation(newNav);
        localStorage.setItem('sidebarNavOrder', JSON.stringify(newNav));
      }
    }
    setDraggedSection(null);
  };

  if (!sidebarOpen) return null;

  // Filter navigation items based on search query
  const filteredNavigation = searchQuery
    ? navigation.map(section => ({
        ...section,
        items: section.items.filter(item =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })).filter(section => section.items.length > 0)
    : navigation;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <nav className="p-3 space-y-4 flex-1 overflow-y-auto">
        {/* Search Filter */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 focus:border-teams-purple focus:bg-white rounded text-sm outline-none transition-colors"
            aria-label="Search navigation items"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors"
              aria-label="Clear search"
            >
              <XIcon className="w-3 h-3 text-gray-500" />
            </button>
          )}
        </div>

        {/* Regular Sections */}
        {filteredNavigation.map((section, sectionIdx) => (
          <div
            key={sectionIdx}
            draggable={section.draggable}
            onDragStart={(e) => section.draggable && handleSectionDragStart(e, sectionIdx)}
            onDragOver={(e) => section.draggable && handleSectionDragOver(e)}
            onDrop={(e) => section.draggable && handleSectionDrop(e, sectionIdx)}
            className={`${section.draggable ? 'cursor-move' : ''} ${
              sectionIdx > 0 && section.priority !== filteredNavigation[sectionIdx - 1]?.priority ? 'pt-4 mt-4 border-t border-gray-100' : ''
            }`}
          >
            <div className="flex items-center justify-between px-3 mb-2">
              <h3 className={`text-xs font-semibold uppercase tracking-wide ${
                section.pinned ? 'text-teams-purple' : 'text-gray-500'
              }`}>
                {section.section}
              </h3>
              {section.draggable && (
                <GripVertical className="w-3 h-3 text-gray-400" />
              )}
            </div>
            <div className="space-y-1">
              {section.items.map((item) => {
                const sectionExternal = (section as any).external || false;
                const isActive = !sectionExternal && location.pathname === item.href;
                const Icon = item.icon;
                const isFavorite = favorites.includes(item.name);

                // External links
                if (sectionExternal) {
                  return (
                    <div key={item.name} className="flex items-center group">
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all text-primary-700 hover:bg-primary-100"
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium flex-1">{item.name}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-accent-gold" />
                      </a>
                      <button
                        onClick={() => toggleFavorite(item.name)}
                        className="p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Star className={`w-3 h-3 ${isFavorite ? 'fill-accent-gold text-accent-gold' : 'text-primary-400'}`} />
                      </button>
                    </div>
                  );
                }

                // Internal links
                return (
                  <div key={item.name} className="flex items-center group">
                    <Link
                      to={item.href}
                      className={`
                        flex-1 flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200
                        ${
                          isActive
                            ? 'bg-teams-light-purple text-teams-purple font-semibold shadow-sm border-l-2 border-teams-purple'
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 hover:translate-x-0.5'
                        }
                      `}
                    >
                      <Icon className={`w-4 h-4 transition-transform ${isActive ? '' : 'group-hover:scale-110'}`} />
                      <span className="text-sm flex-1">{item.name}</span>
                    </Link>
                    <button
                      onClick={() => toggleFavorite(item.name)}
                      className="p-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                    >
                      <Star className={`w-3.5 h-3.5 transition-all ${isFavorite ? 'fill-teams-purple text-teams-purple' : 'text-gray-400 hover:text-teams-purple'}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => {
            toggleDarkMode();
            document.documentElement.classList.toggle('dark');
          }}
          className="flex items-center space-x-2 w-full px-3 py-2 mb-3 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
        <div className="text-xs text-gray-500">
          <p className="font-semibold mb-1">SPA v1.0.0</p>
          <p>Powered by AI</p>
        </div>
      </div>
    </aside>
  );
};
