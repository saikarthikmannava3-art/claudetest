import { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Minimize2,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  Calendar,
  FileText,
  Move,
} from 'lucide-react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/appStore';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const API_BASE = 'http://localhost:8000/api/chatbot';

export const ChatbotWidget = () => {
  const location = useLocation();
  const { user, addToast } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hi ${user?.name || 'there'}! 👋 I'm your AI assistant. I can help you with tasks, schedule, Jira tickets, and more. How can I assist you today?`,
      timestamp: new Date(),
      suggestions: [
        "What's my schedule?",
        'Create a task for me',
        'Show my Jira tickets',
        'Check code quality',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Drag state
  const [position, setPosition] = useState({ x: 24, y: 24 }); // bottom-right default (6 * 4 = 24px)
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  // ESC key to close chatbot
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  // Handle drag start
  const handleDragStart = (e: React.MouseEvent) => {
    if (!widgetRef.current) return;

    const rect = widgetRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  };

  // Handle dragging
  useEffect(() => {
    const handleDrag = (e: MouseEvent) => {
      if (!isDragging) return;

      const newX = window.innerWidth - (e.clientX + (isOpen ? 384 : 64) - dragOffset.x);
      const newY = window.innerHeight - (e.clientY + (isOpen && !isMinimized ? 600 : isOpen ? 64 : 64) - dragOffset.y);

      // Keep within viewport bounds
      const maxX = window.innerWidth - (isOpen ? 384 : 64);
      const maxY = window.innerHeight - (isOpen && !isMinimized ? 600 : isOpen ? 64 : 64);

      setPosition({
        x: Math.max(24, Math.min(newX, maxX - 24)),
        y: Math.max(24, Math.min(newY, maxY - 24)),
      });
    };

    const handleDragEnd = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleDrag);
      window.addEventListener('mouseup', handleDragEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleDrag);
      window.removeEventListener('mouseup', handleDragEnd);
    };
  }, [isDragging, dragOffset, isOpen, isMinimized]);

  const quickActions = [
    { icon: CheckCircle2, label: 'Task', prompt: 'Create a task: ' },
    { icon: Clock, label: 'Reminder', prompt: 'Set a reminder to ' },
    { icon: AlertTriangle, label: 'Jira', prompt: 'Create a Jira ticket for ' },
    { icon: TrendingUp, label: 'Health', prompt: 'Check health of ' },
    { icon: FileText, label: 'Docs', prompt: 'Show docs for ' },
    { icon: Calendar, label: 'Schedule', prompt: "What's my schedule?" },
  ];

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    try {
      // Build conversation history for context
      const conversationHistory = [
        ...messages.map(m => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content
        })),
        {
          role: 'user',
          content: currentInput
        }
      ];

      // Send to AI backend
      const response = await axios.post(`${API_BASE}/chat`, {
        messages: conversationHistory,
        user_context: {
          userName: user?.name,
          currentPage: location.pathname,
          timestamp: new Date().toISOString()
        }
      });

      const aiResponse: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.data.message,
        timestamp: new Date(),
        suggestions: response.data.suggestions || [
          'Tell me more',
          'What else can you help with?'
        ],
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error('Failed to get AI response:', error);

      // Fallback response on error
      const errorResponse: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error. Please try again or check your connection. 🔄",
        timestamp: new Date(),
        suggestions: ['Try again', 'Contact support'],
      };

      setMessages((prev) => [...prev, errorResponse]);

      addToast({
        type: 'error',
        message: 'Failed to get AI response. Please check if the backend is running.',
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <div
          ref={widgetRef}
          style={{
            position: 'fixed',
            right: `${position.x}px`,
            bottom: `${position.y}px`,
            cursor: isDragging ? 'grabbing' : 'grab',
          }}
          className="z-50 group"
          onMouseDown={handleDragStart}
        >
          <div className="relative">
            {/* Pulsing ring */}
            <div className="absolute inset-0 bg-accent-gold rounded-full animate-ping opacity-20"></div>

            {/* Main button */}
            <div
              onClick={(e) => {
                if (!isDragging) {
                  e.stopPropagation();
                  setIsOpen(true);
                }
              }}
              className="relative w-16 h-16 bg-gradient-to-br from-accent-gold to-accent-light-gold rounded-full shadow-2xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110"
            >
              <MessageCircle className="w-8 h-8 text-sephora-black" />
            </div>

            {/* Notification badge */}
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-status-error rounded-full border-2 border-white flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>

            {/* Drag indicator */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-sephora-black/80 text-white px-2 py-0.5 rounded text-xs whitespace-nowrap flex items-center space-x-1">
                <Move className="w-3 h-3" />
                <span>Drag me</span>
              </div>
            </div>
          </div>

          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-sephora-black text-white px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shadow-lg">
              Ask me
              <div className="absolute top-full right-6 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-sephora-black"></div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          ref={widgetRef}
          style={{
            position: 'fixed',
            right: `${position.x}px`,
            bottom: `${position.y}px`,
          }}
          className={`z-50 bg-white rounded-3xl shadow-2xl border border-primary-100 transition-all duration-300 ${
            isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'
          }`}
        >
          {/* Header */}
          <div
            className="bg-gradient-to-r from-accent-gold to-accent-light-gold rounded-t-3xl px-6 py-4 flex items-center justify-between cursor-grab active:cursor-grabbing"
            onMouseDown={handleDragStart}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-sephora-black" />
              </div>
              <div>
                <h3 className="font-bold text-sephora-black text-sm">
                  AI Assistant
                </h3>
                <div className="flex items-center space-x-1.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-sephora-black/70">Online</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Move className="w-4 h-4 text-sephora-black/50" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMinimized(!isMinimized);
                }}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Minimize2 className="w-4 h-4 text-sephora-black" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-sephora-black" />
              </button>
            </div>
          </div>

          {/* Chat Content (hidden when minimized) */}
          {!isMinimized && (
            <>
              {/* Quick Actions */}
              <div className="px-4 py-3 bg-primary-50/50 border-b border-primary-100">
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {quickActions.map((action, idx) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleQuickAction(action.prompt)}
                        className="flex-shrink-0 flex items-center space-x-1.5 px-3 py-1.5 bg-white hover:bg-accent-gold/10 border border-primary-200 hover:border-accent-gold rounded-full transition-all text-xs font-medium"
                      >
                        <Icon className="w-3.5 h-3.5 text-accent-gold" />
                        <span className="text-primary-700">{action.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Messages */}
              <div className="h-[400px] overflow-y-auto p-4 space-y-4 scrollbar-thin">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[80%] ${
                        message.role === 'user'
                          ? 'bg-sephora-black text-white'
                          : 'bg-primary-50 text-sephora-black'
                      } rounded-2xl px-4 py-3`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>

                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {message.suggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => setInput(suggestion)}
                              className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded-full text-xs transition-colors"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-primary-50 rounded-2xl px-4 py-3">
                      <div className="flex space-x-1.5">
                        <div
                          className="w-2 h-2 bg-accent-gold rounded-full animate-bounce"
                          style={{ animationDelay: '0ms' }}
                        />
                        <div
                          className="w-2 h-2 bg-accent-gold rounded-full animate-bounce"
                          style={{ animationDelay: '150ms' }}
                        />
                        <div
                          className="w-2 h-2 bg-accent-gold rounded-full animate-bounce"
                          style={{ animationDelay: '300ms' }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-primary-100 bg-white rounded-b-3xl">
                <div className="flex items-center space-x-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') handleSend();
                    }}
                    placeholder="Ask me anything..."
                    className="flex-1 px-4 py-2.5 bg-primary-50 border border-primary-200 focus:border-accent-gold rounded-xl outline-none text-sm transition-colors"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="p-2.5 bg-gradient-to-r from-accent-gold to-accent-light-gold hover:shadow-lg disabled:from-primary-200 disabled:to-primary-200 disabled:cursor-not-allowed rounded-xl transition-all"
                  >
                    <Send className="w-4 h-4 text-sephora-black" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #C9A962;
          border-radius: 10px;
        }
      `}</style>
    </>
  );
};
