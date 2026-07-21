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
  X,
} from 'lucide-react';

// Same navigation structure as Sidebar - includes all available items for pinning
const navigation = [
  {
    section: 'Personal Assistant',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'My Notes', href: '/notes', icon: StickyNote },
      { name: 'Meetings', href: '/meetings', icon: Calendar },
      { name: 'Tasks & Todos', href: '/tasks', icon: CheckSquare },
      { name: 'Reminders', href: '/reminders', icon: Bell },
      { name: 'Quick Links', href: '/links', icon: LinkIcon },
    ]
  },
  {
    section: 'Sephora Quick Links',
    external: true,
    items: [
      { name: 'Day Force', href: 'https://dayforce.sephora.com', icon: Calendar },
      { name: 'My Sephora Learning', href: 'https://learning.sephora.com', icon: Lightbulb },
      { name: 'My Sephora Career', href: 'https://career.sephora.com', icon: TrendingUp },
      { name: 'Ben IQ', href: 'https://beniq.sephora.com', icon: BarChart3 },
      { name: 'iCare', href: 'https://icare.sephora.com', icon: Activity },
      { name: 'Benevity', href: 'https://benevity.sephora.com', icon: Sparkles },
      { name: 'Box', href: 'https://box.sephora.com', icon: Briefcase },
      { name: 'Service Portal', href: 'https://serviceportal.sephora.com', icon: Settings },
      { name: 'People Search', href: 'https://peoplesearch.sephora.com', icon: Users },
    ]
  },
  {
    section: 'Engineering',
    items: [
      { name: 'Active Issues', href: '/incidents', icon: AlertTriangle },
      { name: 'Code Quality', href: '/quality', icon: FileCode },
      { name: 'Code Review', href: '/code-review', icon: GitCompare },
      { name: 'Documentation', href: '/documents', icon: BookOpen },
      { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    ]
  },
  {
    section: 'Settings',
    items: [
      { name: 'AI Assistant', href: '/assistant', icon: Sparkles },
      { name: 'Configuration', href: '/config', icon: Settings },
    ]
  }
];

export const PinnedBar = () => {
  const location = useLocation();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sidebarFavorites');
    if (saved) {
      setFavorites(JSON.parse(saved));
    }
  }, []);

  // Listen for storage changes (when sidebar updates favorites)
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('sidebarFavorites');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    // Also listen to custom event for same-window updates
    window.addEventListener('favoritesChanged', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('favoritesChanged', handleStorageChange);
    };
  }, []);

  // Get all items as flat list
  const allItems = navigation.flatMap(section =>
    section.items.map(item => ({ ...item, sectionName: section.section, isExternal: section.external }))
  );

  const favoriteItems = allItems.filter(item => favorites.includes(item.name));

  const removeFavorite = (itemName: string) => {
    const newFavorites = favorites.filter(f => f !== itemName);
    setFavorites(newFavorites);
    localStorage.setItem('sidebarFavorites', JSON.stringify(newFavorites));
    window.dispatchEvent(new Event('favoritesChanged'));
  };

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
      const newFavorites = [...favorites];
      const draggedIndex = newFavorites.indexOf(draggedItem);
      const targetIndex = newFavorites.indexOf(targetName);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        newFavorites.splice(draggedIndex, 1);
        newFavorites.splice(targetIndex, 0, draggedItem);
        setFavorites(newFavorites);
        localStorage.setItem('sidebarFavorites', JSON.stringify(newFavorites));
        window.dispatchEvent(new Event('favoritesChanged'));
      }
    }
    setDraggedItem(null);
  };

  if (favoriteItems.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-sephora-black via-sephora-dark-gray to-sephora-black border-b border-primary-200 shadow-md">
      <div className="px-6 py-3">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-thin">
          <div className="flex items-center gap-2 text-accent-gold flex-shrink-0">
            <Star className="w-4 h-4 fill-accent-gold" />
            <span className="text-xs font-semibold uppercase tracking-wider">Pinned</span>
          </div>

          <div className="h-4 w-px bg-primary-300 flex-shrink-0" />

          <div className="flex items-center gap-2 flex-1">
            {favoriteItems.map((item) => {
              const isActive = !item.isExternal && location.pathname === item.href;
              const Icon = item.icon;
              const isDragging = draggedItem === item.name;

              // External links
              if (item.isExternal) {
                return (
                  <div
                    key={item.name}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.name)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, item.name)}
                    className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all bg-white/10 hover:bg-white/20 border border-white/10 flex-shrink-0 ${
                      isDragging ? 'opacity-50' : ''
                    }`}
                  >
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
                      <GripVertical className="w-3 h-3 text-accent-gold" />
                    </button>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2"
                    >
                      <Icon className="w-4 h-4 text-accent-gold" strokeWidth={2} />
                      <span className="text-sm font-medium text-white whitespace-nowrap">{item.name}</span>
                      <ExternalLink className="w-3 h-3 text-accent-gold/60" />
                    </a>
                    <button
                      onClick={() => removeFavorite(item.name)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10 rounded p-0.5"
                    >
                      <X className="w-3 h-3 text-white/60 hover:text-white" />
                    </button>
                  </div>
                );
              }

              // Internal links
              return (
                <div
                  key={item.name}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.name)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, item.name)}
                  className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all flex-shrink-0 ${
                    isDragging ? 'opacity-50' : ''
                  } ${
                    isActive
                      ? 'bg-accent-gold text-sephora-black shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 border border-white/10 text-white'
                  }`}
                >
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
                    <GripVertical className={`w-3 h-3 ${isActive ? 'text-sephora-black' : 'text-accent-gold'}`} />
                  </button>
                  <Link to={item.href} className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-sephora-black' : 'text-accent-gold'}`} strokeWidth={2} />
                    <span className="text-sm font-medium whitespace-nowrap">{item.name}</span>
                  </Link>
                  <button
                    onClick={() => removeFavorite(item.name)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10 rounded p-0.5"
                  >
                    <X className={`w-3 h-3 ${isActive ? 'text-sephora-black/60' : 'text-white/60'} hover:text-current`} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
