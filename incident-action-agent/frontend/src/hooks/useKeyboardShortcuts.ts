import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';

interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

export const useKeyboardShortcuts = () => {
  const navigate = useNavigate();
  const { toggleSidebar, addToast } = useAppStore();

  const shortcuts: KeyboardShortcut[] = [
    {
      key: 'k',
      ctrl: true,
      action: () => {
        // Toggle command palette / search (to be implemented)
        addToast({
          type: 'info',
          message: '⌘K - Command palette coming soon!',
        });
      },
      description: 'Open command palette',
    },
    {
      key: 'n',
      ctrl: true,
      action: () => {
        navigate('/notes');
        addToast({
          type: 'success',
          message: 'Navigated to Notes',
        });
      },
      description: 'Go to Notes',
    },
    {
      key: 'm',
      ctrl: true,
      action: () => {
        navigate('/meetings');
        addToast({
          type: 'success',
          message: 'Navigated to Meetings',
        });
      },
      description: 'Go to Meetings',
    },
    {
      key: 't',
      ctrl: true,
      action: () => {
        navigate('/tasks');
        addToast({
          type: 'success',
          message: 'Navigated to Tasks',
        });
      },
      description: 'Go to Tasks',
    },
    {
      key: 'h',
      ctrl: true,
      action: () => {
        navigate('/');
        addToast({
          type: 'success',
          message: 'Navigated to Dashboard',
        });
      },
      description: 'Go to Home/Dashboard',
    },
    {
      key: 'b',
      ctrl: true,
      action: () => {
        toggleSidebar();
      },
      description: 'Toggle sidebar',
    },
    {
      key: '/',
      ctrl: true,
      action: () => {
        addToast({
          type: 'info',
          message: '💡 Keyboard Shortcuts:\n⌘H - Home\n⌘N - Notes\n⌘M - Meetings\n⌘T - Tasks\n⌘B - Toggle Sidebar',
          duration: 6000,
        });
      },
      description: 'Show keyboard shortcuts',
    },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input, textarea, or contenteditable
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      shortcuts.forEach((shortcut) => {
        const ctrlMatch = shortcut.ctrl ? (e.ctrlKey || e.metaKey) : !e.ctrlKey && !e.metaKey;
        const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;
        const altMatch = shortcut.alt ? e.altKey : !e.altKey;

        if (
          e.key.toLowerCase() === shortcut.key.toLowerCase() &&
          ctrlMatch &&
          shiftMatch &&
          altMatch
        ) {
          e.preventDefault();
          shortcut.action();
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, toggleSidebar, addToast]);

  return { shortcuts };
};
