import { useState, useEffect } from 'react';
import { X, Send, Camera, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import axios from 'axios';

interface FeedbackPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type FeedbackType = 'bug' | 'feature' | 'ux' | 'data' | 'other';
type Sentiment = 'positive' | 'neutral' | 'negative';

interface FeedbackFormData {
  sentiment: Sentiment | '';
  type: FeedbackType | '';
  text: string;
  screenshot: File | null;
  // Auto-captured fields
  page: string;
  module: string;
  user: string;
  timestamp: string;
  environment: string;
  // Dynamic fields based on type
  expectedBehavior?: string;
  actualBehavior?: string;
  stepsToReproduce?: string;
  featureDescription?: string;
  useCaseDetails?: string;
}

export const FeedbackPanel: React.FC<FeedbackPanelProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const [formData, setFormData] = useState<FeedbackFormData>({
    sentiment: '',
    type: '',
    text: '',
    screenshot: null,
    page: '',
    module: '',
    user: 'current-user@sephora.com', // TODO: Get from auth context
    timestamp: new Date().toISOString(),
    environment: 'production',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  // Auto-capture current page/module
  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        page: location.pathname,
        module: getModuleFromPath(location.pathname),
        timestamp: new Date().toISOString(),
      }));

      // Load draft from localStorage
      const draft = localStorage.getItem('feedback-draft');
      if (draft) {
        const parsedDraft = JSON.parse(draft);
        setFormData(prev => ({ ...prev, ...parsedDraft }));
      }
    }
  }, [isOpen, location]);

  // Save draft to localStorage
  useEffect(() => {
    if (isOpen && (formData.text || formData.type)) {
      localStorage.setItem('feedback-draft', JSON.stringify({
        sentiment: formData.sentiment,
        type: formData.type,
        text: formData.text,
        expectedBehavior: formData.expectedBehavior,
        actualBehavior: formData.actualBehavior,
        stepsToReproduce: formData.stepsToReproduce,
        featureDescription: formData.featureDescription,
        useCaseDetails: formData.useCaseDetails,
      }));
    }
  }, [formData, isOpen]);

  const getModuleFromPath = (path: string): string => {
    const pathMap: Record<string, string> = {
      '/': 'Dashboard',
      '/quality': 'Code Quality',
      '/code-review': 'Code Review',
      '/jira': 'Jira Integration',
      '/github/config': 'GitHub Configuration',
      '/incidents': 'Incidents',
      '/trigger': 'Trigger Incident',
      '/manager': 'Manager Dashboard',
      '/executive': 'Executive Dashboard',
      '/workflows': 'Workflows',
      '/sprint-calendar': 'Sprint Calendar',
      '/leave': 'Leave Calendar',
      '/holiday-freeze': 'Holiday Freeze',
    };
    return pathMap[path] || 'Unknown';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== '') {
          if (key === 'screenshot' && value instanceof File) {
            formDataToSend.append(key, value);
          } else {
            formDataToSend.append(key, String(value));
          }
        }
      });

      const response = await axios.post('http://localhost:8000/api/feedback/submit', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setReferenceId(response.data.reference_id);
        setSubmitted(true);
        localStorage.removeItem('feedback-draft');

        // Auto-close after 3 seconds
        setTimeout(() => {
          handleClose();
        }, 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setReferenceId(null);
    setError(null);
    setFormData({
      sentiment: '',
      type: '',
      text: '',
      screenshot: null,
      page: '',
      module: '',
      user: 'current-user@sephora.com',
      timestamp: new Date().toISOString(),
      environment: 'production',
    });
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, screenshot: e.target.files![0] }));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-xl bg-white shadow-2xl z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-teams-purple to-teams-dark-purple p-6 border-b border-white/20 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Send Feedback</h2>
                  <p className="text-white/80 text-sm">Help us improve your experience</p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Success State */}
            {submitted && (
              <div className="p-6">
                <div className="bg-green-50 border-2 border-green-300 rounded-xl p-6 text-center">
                  <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-green-900 mb-2">Thank You!</h3>
                  <p className="text-sm text-green-800 mb-4">
                    Your feedback has been submitted successfully.
                  </p>
                  {referenceId && (
                    <div className="bg-white rounded-lg p-3 mb-4">
                      <p className="text-xs text-gray-600 mb-1">Reference ID</p>
                      <p className="font-mono font-semibold text-teams-purple">{referenceId}</p>
                    </div>
                  )}
                  <p className="text-xs text-gray-600">This panel will close automatically.</p>
                </div>
              </div>
            )}

            {/* Form */}
            {!submitted && (
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Sentiment */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    How are you feeling? *
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['positive', 'neutral', 'negative'] as Sentiment[]).map((sentiment) => (
                      <button
                        key={sentiment}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, sentiment }))}
                        className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                          formData.sentiment === sentiment
                            ? 'border-teams-purple bg-teams-purple/10 text-teams-purple'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {sentiment === 'positive' && '😊 Happy'}
                        {sentiment === 'neutral' && '😐 Neutral'}
                        {sentiment === 'negative' && '😞 Frustrated'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Feedback Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    What type of feedback? *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as FeedbackType }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none"
                    required
                  >
                    <option value="">Select type...</option>
                    <option value="bug">🐛 Bug Report</option>
                    <option value="feature">✨ Feature Request</option>
                    <option value="ux">🎨 UX Improvement</option>
                    <option value="data">📊 Data Issue</option>
                    <option value="other">💬 Other</option>
                  </select>
                </div>

                {/* Dynamic Fields for Bug */}
                {formData.type === 'bug' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        What did you expect to happen?
                      </label>
                      <input
                        type="text"
                        value={formData.expectedBehavior || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, expectedBehavior: e.target.value }))}
                        placeholder="e.g., The button should save my changes"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        What actually happened?
                      </label>
                      <input
                        type="text"
                        value={formData.actualBehavior || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, actualBehavior: e.target.value }))}
                        placeholder="e.g., The page reloaded without saving"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Steps to reproduce
                      </label>
                      <textarea
                        value={formData.stepsToReproduce || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, stepsToReproduce: e.target.value }))}
                        placeholder="1. Go to... 2. Click on... 3. See error..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none resize-none"
                      />
                    </div>
                  </>
                )}

                {/* Dynamic Fields for Feature Request */}
                {formData.type === 'feature' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Describe the feature
                      </label>
                      <textarea
                        value={formData.featureDescription || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, featureDescription: e.target.value }))}
                        placeholder="What would you like to see added?"
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Use case / Why is this needed?
                      </label>
                      <textarea
                        value={formData.useCaseDetails || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, useCaseDetails: e.target.value }))}
                        placeholder="How would this help you in your daily work?"
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none resize-none"
                      />
                    </div>
                  </>
                )}

                {/* Main Feedback Text */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Your Feedback *
                  </label>
                  <textarea
                    value={formData.text}
                    onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
                    placeholder="Tell us more about your experience..."
                    rows={5}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-teams-purple focus:ring-2 focus:ring-teams-purple/20 outline-none resize-none"
                  />
                </div>

                {/* Screenshot Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Screenshot (optional)
                  </label>
                  <label className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-teams-purple cursor-pointer transition-colors">
                    <Camera className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {formData.screenshot ? formData.screenshot.name : 'Click to upload screenshot'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Auto-captured Metadata */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Auto-captured Info</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">Page:</span>
                      <span className="ml-2 font-medium text-gray-700">{formData.page}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Module:</span>
                      <span className="ml-2 font-medium text-gray-700">{formData.module}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">User:</span>
                      <span className="ml-2 font-medium text-gray-700">{formData.user}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Environment:</span>
                      <span className="ml-2 font-medium text-gray-700">{formData.environment}</span>
                    </div>
                  </div>
                </div>

                {/* Error State */}
                {error && (
                  <div className="bg-red-50 border border-red-300 rounded-lg p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-red-900 mb-1">Submission Failed</h4>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !formData.sentiment || !formData.type || !formData.text}
                    className="flex-1 px-6 py-3 bg-teams-purple text-white rounded-lg hover:bg-teams-dark-purple disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-semibold flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Feedback
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
