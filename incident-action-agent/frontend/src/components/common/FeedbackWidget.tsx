import { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Minimize2,
  Star,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  AlertTriangle,
  Move,
  Check,
} from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../../store/appStore';

interface FeedbackData {
  type: 'bug' | 'feature' | 'improvement' | 'general';
  rating: number;
  message: string;
  page: string;
  timestamp: Date;
}

interface FeedbackWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackWidget = ({ isOpen, onClose }: FeedbackWidgetProps) => {
  const [feedbackType, setFeedbackType] = useState<FeedbackData['type']>('general');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const { addToast } = useAppStore();

  // Drag state - start position in bottom-right, away from chatbot
  const [position, setPosition] = useState({ x: 24, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const widgetRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async () => {
    if (!message.trim() || rating === 0) return;

    setIsSubmitting(true);

    const feedbackData: FeedbackData = {
      type: feedbackType,
      rating,
      message: message.trim(),
      page: window.location.pathname,
      timestamp: new Date(),
    };

    try {
      await axios.post('http://localhost:8000/api/feedback', feedbackData);

      addToast({
        type: 'success',
        message: 'Thank you! Your feedback has been submitted.',
      });

      setIsSubmitted(true);
      setTimeout(() => {
        onClose();
        setIsSubmitted(false);
        setMessage('');
        setRating(0);
        setFeedbackType('general');
      }, 2000);
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      addToast({
        type: 'error',
        message: 'Failed to submit feedback. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Handle drag
  const handleDragStart = (e: React.MouseEvent) => {
    if (!widgetRef.current) return;

    const rect = widgetRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  };

  useEffect(() => {
    const handleDrag = (e: MouseEvent) => {
      if (!isDragging) return;

      const newX = window.innerWidth - (e.clientX + 384 - dragOffset.x);
      const newY = window.innerHeight - (e.clientY + (isMinimized ? 64 : 500) - dragOffset.y);

      const maxX = window.innerWidth - 384;
      const maxY = window.innerHeight - (isMinimized ? 64 : 500);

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
  }, [isDragging, dragOffset, isMinimized]);

  const feedbackTypes = [
    { type: 'bug' as const, label: 'Bug', icon: ThumbsDown, color: 'bg-red-50 text-red-600 border-red-200' },
    { type: 'feature' as const, label: 'Feature', icon: Lightbulb, color: 'bg-purple-50 text-purple-600 border-purple-200' },
    { type: 'improvement' as const, label: 'Improve', icon: ThumbsUp, color: 'bg-green-50 text-green-600 border-green-200' },
    { type: 'general' as const, label: 'General', icon: MessageSquare, color: 'bg-blue-50 text-blue-600 border-blue-200' },
  ];

  if (!isOpen) return null;

  return (
    <div
      ref={widgetRef}
      style={{
        position: 'fixed',
        right: `${position.x}px`,
        bottom: `${position.y}px`,
      }}
      className={`z-[100] bg-white rounded-2xl shadow-2xl border border-gray-200 transition-all duration-300 ${
        isMinimized ? 'w-80 h-16' : 'w-96 h-[500px]'
      }`}
    >
      {/* Header */}
      <div
        className="bg-gradient-to-r from-teams-purple to-teams-dark-purple rounded-t-2xl px-6 py-4 flex items-center justify-between cursor-grab active:cursor-grabbing"
        onMouseDown={handleDragStart}
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Share Feedback</h3>
            <div className="flex items-center space-x-1.5">
              <span className="text-xs text-white/80">Help us improve</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Move className="w-4 h-4 text-white/50" />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(!isMinimized);
            }}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
          >
            <Minimize2 className="w-4 h-4 text-white" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      {/* Content (hidden when minimized) */}
      {!isMinimized && (
        <div className="p-6 space-y-4 h-[calc(100%-72px)] overflow-y-auto">
          {!isSubmitted ? (
            <>
              {/* Feedback Type */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {feedbackTypes.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.type}
                        onClick={() => setFeedbackType(item.type)}
                        className={`flex flex-col items-center gap-1 px-2 py-2.5 rounded-lg border-2 transition-all ${
                          feedbackType === item.type
                            ? item.color + ' border-current'
                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" strokeWidth={2} />
                        <span className="text-xs font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Rating</label>
                <div className="flex gap-2 justify-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="transition-all hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating
                            ? 'text-teams-purple fill-teams-purple'
                            : 'text-gray-300'
                        }`}
                        strokeWidth={2}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Message</label>
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you think..."
                  rows={6}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-teams-purple rounded-lg outline-none text-sm resize-none transition-colors"
                />
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={!message.trim() || rating === 0 || isSubmitting}
                className="w-full py-3 bg-teams-purple hover:bg-teams-dark-purple disabled:bg-gray-200 disabled:cursor-not-allowed rounded-lg transition-all flex items-center justify-center gap-2 font-semibold text-white text-sm"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" strokeWidth={2.5} />
                    <span>Send Feedback</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="py-16 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" strokeWidth={2.5} />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Thank You!</h4>
              <p className="text-sm text-gray-600">Your feedback has been submitted.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
