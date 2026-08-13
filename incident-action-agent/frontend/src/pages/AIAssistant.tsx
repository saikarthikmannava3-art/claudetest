import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Calendar,
  TrendingUp,
  RotateCcw,
  Zap,
  MessageCircle,
  ArrowRight,
  Star,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/appStore';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  actions?: Action[];
  suggestions?: string[];
}

interface Action {
  type: string;
  label: string;
  data?: any;
  status?: 'idle' | 'loading' | 'done' | 'error';
}

export const AIAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const addToast = useAppStore((s) => s.addToast);

  const extractTitle = (content: string): string => {
    const boldMatch = content.match(/\*\*([^*]+)\*\*/g);
    if (boldMatch && boldMatch.length >= 2) {
      return boldMatch[1].replace(/\*\*/g, '').trim();
    }
    return content.split('\n').find((l) => l.trim().length > 0)?.trim() || 'Untitled';
  };

  const updateActionStatus = (messageId: string, actionIdx: number, status: Action['status']) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId || !msg.actions) return msg;
        const updated = msg.actions.map((a, i) =>
          i === actionIdx ? { ...a, status } : a
        );
        return { ...msg, actions: updated };
      })
    );
  };

  const executeAction = useCallback(async (action: Action, messageId: string, actionIdx: number, content: string) => {
    if (action.status === 'loading' || action.status === 'done') return;

    const title = extractTitle(content);
    updateActionStatus(messageId, actionIdx, 'loading');

    try {
      switch (action.type) {
        case 'create-task':
          await api.post('/tasks', { title, priority: 'medium', status: 'todo' });
          break;
        case 'create-reminder':
          await api.post('/reminders', { title, details: title, scheduledAt: new Date(Date.now() + 86400000).toISOString() });
          break;
        case 'create-jira':
          await api.post('/integrations/jira/issues', { summary: title, project: 'PDE', issueType: 'Bug', priority: 'Medium' });
          break;
        default:
          throw new Error(`Unknown action: ${action.type}`);
      }
      updateActionStatus(messageId, actionIdx, 'done');
      addToast({ type: 'success', message: `${action.label} completed successfully` });
    } catch (err: any) {
      updateActionStatus(messageId, actionIdx, 'error');
      addToast({ type: 'error', message: err?.response?.data?.message || err.message || 'Action failed' });
    }
  }, [addToast]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  // Enhanced quick actions with descriptions
  const quickActions = [
    {
      icon: CheckCircle2,
      label: 'Create Task',
      description: 'Add a new task',
      prompt: 'Create a task: ',
      color: 'emerald',
    },
    {
      icon: Clock,
      label: 'Set Reminder',
      description: 'Never forget',
      prompt: 'Set a reminder to ',
      color: 'blue',
    },
    {
      icon: AlertTriangle,
      label: 'Create Jira',
      description: 'Track issues',
      prompt: 'Create a Jira ticket for ',
      color: 'orange',
    },
    {
      icon: TrendingUp,
      label: 'Check Health',
      description: 'Service status',
      prompt: 'Check health status of ',
      color: 'purple',
    },
    {
      icon: FileText,
      label: 'Get Docs',
      description: 'Find info',
      prompt: 'Show documentation for ',
      color: 'pink',
    },
    {
      icon: Calendar,
      label: 'My Schedule',
      description: "Today's plan",
      prompt: "What's my schedule today?",
      color: 'indigo',
    },
  ];

  // Example prompts for inspiration
  const examplePrompts = [
    { icon: Star, text: "What's my schedule today?", category: 'Popular' },
    { icon: CheckCircle2, text: "Show me high priority tasks", category: 'Popular' },
    { icon: TrendingUp, text: "Check payment-service health", category: 'Popular' },
    { icon: AlertTriangle, text: "Create a Jira ticket for bug fix", category: 'Common' },
    { icon: Clock, text: "Set a reminder for tomorrow at 2pm", category: 'Common' },
    { icon: FileText, text: "Show me api-gateway documentation", category: 'Common' },
  ];

  const handleSend = async () => {
    if (!input.trim()) return;

    setShowWelcome(false);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(input);
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 1000);
  };

  const generateResponse = (userInput: string): Message => {
    const input = userInput.toLowerCase();

    if (input.includes('create task') || input.includes('add task')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `✅ **Task Creation**

I'll create this task for you:

**${userInput.replace(/create task|add task/gi, '').trim()}**

Priority: Medium • Status: Todo`,
        timestamp: new Date(),
        actions: [{ type: 'create-task', label: '✓ Create Task' }],
        suggestions: ['Set high priority', 'Add due date', 'Cancel'],
      };
    }

    if (input.includes('remind me') || input.includes('reminder')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `⏰ **Reminder Setup**

I'll remind you about:

**${userInput.replace(/remind me to|reminder|set a reminder/gi, '').trim()}**

When: Tomorrow at 2:00 PM
Where: Outlook + Teams`,
        timestamp: new Date(),
        actions: [{ type: 'create-reminder', label: '✓ Set Reminder' }],
        suggestions: ['Change time', 'Make recurring', 'Cancel'],
      };
    }

    if (input.includes('jira') || input.includes('ticket')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `🎫 **Jira Ticket**

Creating ticket:

**${userInput.replace(/create|jira|ticket|for/gi, '').trim()}**

Project: TECH • Type: Bug • Priority: Medium`,
        timestamp: new Date(),
        actions: [{ type: 'create-jira', label: '✓ Create Ticket' }],
        suggestions: ['High priority', 'Assign to me', 'Cancel'],
      };
    }

    if (input.includes('health') || input.includes('status')) {
      const service =
        input.match(/payment|api|gateway|user|order|inventory/i)?.[0] || 'payment-service';
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `🔍 **${service}** Health

✅ **Excellent** - All systems operational

📊 **Metrics:**
• Uptime: 99.8%
• Response: 45ms
• CPU: 32%
• Memory: 1.2GB / 4GB

Last checked: Just now`,
        timestamp: new Date(),
        suggestions: ['View detailed metrics', 'Check other services', 'Set up alert'],
      };
    }

    if (input.includes('docs') || input.includes('documentation')) {
      const service = input.match(/payment|api|gateway|user|order/i)?.[0] || 'api-gateway';
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📚 **${service}** Documentation

**Overview:**
REST API routing with authentication and rate limiting

**Features:**
✓ JWT authentication
✓ Rate limiting (1000 req/min)
✓ Health check endpoints
✓ Swagger documentation

📎 [Confluence](https://confluence.sephora.com) • [GitHub](https://github.com/sephora)

Updated: 2 hours ago`,
        timestamp: new Date(),
        suggestions: ['View API endpoints', 'Check code quality', 'View architecture'],
      };
    }

    if (input.includes('schedule') || input.includes('today')) {
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📅 **Today's Schedule**

**Good evening, Karthik!** Here's what's coming up:

**🕐 2:00 PM** - Sprint Planning
Engineering Team • Teams Meeting

**🕓 4:00 PM** - 1:1 with Sarah
Conference Room A

**Tasks Due:** 5 tasks
**Free Time:** 10:00 AM - 2:00 PM ✨`,
        timestamp: new Date(),
        suggestions: ['Show all tasks', 'Add new meeting', 'View full week'],
      };
    }

    return {
      id: Date.now().toString(),
      role: 'assistant',
      content: `👋 **I'm here to help!**

I can assist you with:

✨ **Tasks & Productivity**
Create tasks, set reminders, view schedule

🎫 **Jira & Tickets**
Create and manage tickets

📊 **Monitoring**
Check service health, view incidents

📚 **Documentation**
Search docs and API references

Try asking me something, or click a suggestion below!`,
      timestamp: new Date(),
      suggestions: [
        "What's my schedule?",
        "Check service health",
        "Create a task",
        "Show incidents",
      ],
    };
  };

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  const handleExamplePrompt = (prompt: string) => {
    setInput(prompt);
    setTimeout(() => handleSend(), 100);
  };

  const clearChat = () => {
    setMessages([]);
    setShowWelcome(true);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-white via-primary-50/30 to-accent-gold/5">
      {/* Premium Header */}
      <div className="bg-white/95 backdrop-blur-xl border-b border-primary-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-accent-gold to-accent-light-gold rounded-2xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-7 h-7 text-sephora-black" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-3 border-white shadow-sm"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-sephora-black tracking-tight">
                  AI Assistant
                </h1>
                <p className="text-sm text-primary-500 font-medium mt-0.5">
                  Good evening, Karthik • Always ready to help
                </p>
              </div>
            </div>

            {!showWelcome && (
              <button
                onClick={clearChat}
                className="flex items-center space-x-2 px-4 py-2.5 hover:bg-primary-50 rounded-xl transition-all group"
              >
                <RotateCcw className="w-4 h-4 text-primary-500 group-hover:text-accent-gold transition-colors" />
                <span className="text-sm font-medium text-primary-700 group-hover:text-accent-gold transition-colors">
                  New Chat
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8">
          {/* Welcome Screen */}
          {showWelcome && messages.length === 0 && (
            <div className="py-12 space-y-10">
              {/* Hero Section */}
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-accent-gold to-accent-light-gold rounded-3xl shadow-xl mb-4">
                  <MessageCircle className="w-10 h-10 text-sephora-black" />
                </div>
                <h2 className="text-4xl font-bold text-sephora-black">
                  How can I help you today?
                </h2>
                <p className="text-lg text-primary-600 max-w-2xl mx-auto">
                  Ask me anything about your tasks, schedule, services, or create something new
                </p>
              </div>

              {/* Quick Actions Grid */}
              <div>
                <h3 className="text-sm font-semibold text-primary-500 uppercase tracking-wider mb-4 text-center">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {quickActions.map((action, idx) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleQuickAction(action.prompt)}
                        className="group p-6 bg-white hover:bg-accent-gold/5 border-2 border-primary-100 hover:border-accent-gold rounded-2xl transition-all hover:shadow-lg"
                      >
                        <div className="flex flex-col items-center text-center space-y-3">
                          <div className="p-4 bg-accent-gold/10 group-hover:bg-accent-gold rounded-xl transition-colors">
                            <Icon className="w-6 h-6 text-accent-gold group-hover:text-sephora-black transition-colors" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sephora-black text-sm">
                              {action.label}
                            </h4>
                            <p className="text-xs text-primary-500 mt-1">
                              {action.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Example Prompts */}
              <div>
                <h3 className="text-sm font-semibold text-primary-500 uppercase tracking-wider mb-4 text-center">
                  Try Asking
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {examplePrompts.map((example, idx) => {
                    const Icon = example.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleExamplePrompt(example.text)}
                        className="group flex items-center justify-between p-4 bg-white hover:bg-accent-gold/5 border border-primary-200 hover:border-accent-gold rounded-xl transition-all"
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className="w-4 h-4 text-accent-gold" />
                          <span className="text-sm text-primary-700 group-hover:text-sephora-black font-medium">
                            {example.text}
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-primary-300 group-hover:text-accent-gold transition-colors" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {messages.length > 0 && (
            <div className="py-8 space-y-6">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  style={{
                    animation: 'slideIn 0.3s ease-out',
                    animationDelay: `${index * 0.05}s`,
                    animationFillMode: 'both',
                  }}
                >
                  <div className={`max-w-3xl ${message.role === 'user' ? 'w-auto' : 'w-full'}`}>
                    <div
                      className={`${
                        message.role === 'user'
                          ? 'bg-sephora-black text-white ml-auto'
                          : 'bg-white shadow-sm border border-primary-100'
                      } rounded-3xl px-7 py-5 transition-all hover:shadow-md`}
                    >
                      <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                        {message.content}
                      </div>

                      {/* Action Buttons */}
                      {message.actions && message.actions.length > 0 && (
                        <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-primary-100">
                          {message.actions.map((action, idx) => (
                            <button
                              key={idx}
                              onClick={() => executeAction(action, message.id, idx, message.content)}
                              disabled={action.status === 'loading' || action.status === 'done'}
                              className={`flex items-center space-x-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all shadow-sm hover:shadow-md ${
                                action.status === 'done'
                                  ? 'bg-green-100 text-green-700 cursor-default'
                                  : action.status === 'error'
                                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                    : action.status === 'loading'
                                      ? 'bg-primary-200 text-primary-500 cursor-wait'
                                      : 'bg-accent-gold hover:bg-accent-light-gold text-sephora-black'
                              }`}
                            >
                              {action.status === 'loading' ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : action.status === 'done' ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <Zap className="w-4 h-4" />
                              )}
                              <span>{action.status === 'done' ? 'Created!' : action.status === 'error' ? 'Retry' : action.label}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Suggestions */}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {message.suggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => setInput(suggestion)}
                              className="px-4 py-2 bg-primary-50 hover:bg-accent-gold/10 text-primary-700 hover:text-accent-gold rounded-full text-sm font-medium transition-all border border-transparent hover:border-accent-gold/30"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      className={`mt-2 text-xs text-primary-400 px-2 ${
                        message.role === 'user' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white shadow-sm border border-primary-100 rounded-3xl px-7 py-5">
                    <div className="flex space-x-2">
                      <div
                        className="w-2.5 h-2.5 bg-accent-gold rounded-full animate-bounce"
                        style={{ animationDelay: '0ms' }}
                      />
                      <div
                        className="w-2.5 h-2.5 bg-accent-gold rounded-full animate-bounce"
                        style={{ animationDelay: '150ms' }}
                      />
                      <div
                        className="w-2.5 h-2.5 bg-accent-gold rounded-full animate-bounce"
                        style={{ animationDelay: '300ms' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Premium Input Area */}
      <div className="bg-white/95 backdrop-blur-xl border-t border-primary-100 shadow-lg sticky bottom-0">
        <div className="max-w-5xl mx-auto px-8 py-6">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask me anything... (Press Enter to send)"
              className="w-full pl-6 pr-16 py-4 bg-primary-50/50 border-2 border-primary-200 hover:border-accent-gold/30 focus:border-accent-gold focus:bg-white rounded-2xl outline-none resize-none transition-all text-[15px] leading-relaxed"
              rows={1}
              style={{ maxHeight: '120px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="absolute right-3 bottom-3 p-3 bg-gradient-to-r from-accent-gold to-accent-light-gold hover:shadow-lg disabled:from-primary-200 disabled:to-primary-200 disabled:cursor-not-allowed rounded-xl transition-all transform hover:scale-105 active:scale-95"
            >
              <Send className="w-5 h-5 text-sephora-black" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center">
            <div className="flex items-center space-x-2 text-xs text-primary-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-powered assistant • Verify important information</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};
