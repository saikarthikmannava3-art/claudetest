import { MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

interface FeedbackButtonProps {
  onClick: () => void;
}

export const FeedbackButton: React.FC<FeedbackButtonProps> = ({ onClick }) => {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="fixed right-6 bottom-6 z-40 flex items-center gap-2 px-4 py-3 bg-teams-purple text-white rounded-full shadow-lg hover:shadow-xl transition-all font-semibold text-sm"
      title="Send Feedback"
    >
      <MessageSquare className="w-5 h-5" />
      <span>Feedback</span>
    </motion.button>
  );
};
