import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  illustration?: 'notes' | 'tasks' | 'meetings' | 'search' | 'default';
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  illustration = 'default',
}: EmptyStateProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      {/* Illustration */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.5, type: 'spring' }}
        className="relative mb-6"
      >
        {/* Decorative circles */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.2, 0.3],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-32 h-32 rounded-full bg-accent-gold/20"
          />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.1, 0.2],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.5,
            }}
            className="w-40 h-40 rounded-full bg-primary-200/30"
          />
        </div>

        {/* Icon */}
        <div className="relative w-24 h-24 bg-gradient-to-br from-accent-gold/10 to-accent-light-gold/10 backdrop-blur-xl rounded-full flex items-center justify-center border-2 border-accent-gold/20 shadow-lg">
          <Icon className="w-12 h-12 text-accent-gold" strokeWidth={1.5} />
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-3 max-w-md"
      >
        <h3 className="text-2xl font-semibold text-sephora-black">{title}</h3>
        <p className="text-primary-600 leading-relaxed">{description}</p>
      </motion.div>

      {/* Action button */}
      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <button
            onClick={action.onClick}
            className="px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold hover:shadow-lg rounded-xl font-semibold text-sephora-black transition-all transform hover:scale-105"
          >
            {action.label}
          </button>
        </motion.div>
      )}

      {/* Floating elements for visual interest */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-1/4 left-1/4 w-2 h-2 bg-accent-gold rounded-full"
        />
        <motion.div
          animate={{
            y: [0, 20, 0],
            x: [0, -10, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
          className="absolute top-1/3 right-1/4 w-3 h-3 bg-primary-300 rounded-full"
        />
        <motion.div
          animate={{
            y: [0, -15, 0],
            x: [0, 15, 0],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
          className="absolute bottom-1/3 right-1/3 w-1.5 h-1.5 bg-accent-light-gold rounded-full"
        />
      </div>
    </motion.div>
  );
};
