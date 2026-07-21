import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface Step {
  id: string;
  label: string;
  description?: string;
}

interface ProgressIndicatorProps {
  steps: Step[];
  currentStep: number;
  variant?: 'horizontal' | 'vertical';
}

export const ProgressIndicator = ({
  steps,
  currentStep,
  variant = 'horizontal',
}: ProgressIndicatorProps) => {
  if (variant === 'vertical') {
    return (
      <div className="space-y-4">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isUpcoming = index > currentStep;

          return (
            <div key={step.id} className="flex gap-4">
              {/* Step indicator */}
              <div className="flex flex-col items-center">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.1 : 1,
                    backgroundColor: isCompleted || isCurrent ? '#C9A962' : '#E5E7EB',
                  }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    isCompleted || isCurrent
                      ? 'border-accent-gold'
                      : 'border-primary-300'
                  }`}
                >
                  {isCompleted ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    >
                      <Check className="w-5 h-5 text-white" strokeWidth={3} />
                    </motion.div>
                  ) : (
                    <span
                      className={`text-sm font-semibold ${
                        isCurrent ? 'text-white' : 'text-primary-500'
                      }`}
                    >
                      {index + 1}
                    </span>
                  )}
                </motion.div>

                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="w-0.5 h-12 bg-primary-200 my-2 relative overflow-hidden">
                    <motion.div
                      initial={{ height: '0%' }}
                      animate={{
                        height: isCompleted ? '100%' : '0%',
                      }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0 bg-accent-gold"
                    />
                  </div>
                )}
              </div>

              {/* Step content */}
              <div className="flex-1 pb-8">
                <motion.h4
                  animate={{
                    color: isCompleted || isCurrent ? '#000000' : '#6B7280',
                  }}
                  className={`text-sm font-semibold ${
                    isCurrent ? 'text-sephora-black' : ''
                  }`}
                >
                  {step.label}
                </motion.h4>
                {step.description && (
                  <p className="text-xs text-primary-500 mt-1">{step.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Horizontal variant
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isUpcoming = index > currentStep;

          return (
            <div key={step.id} className="flex-1 flex items-center">
              {/* Step */}
              <div className="flex flex-col items-center flex-1">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.1 : 1,
                    backgroundColor: isCompleted || isCurrent ? '#C9A962' : '#E5E7EB',
                  }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 mb-2 ${
                    isCompleted || isCurrent
                      ? 'border-accent-gold shadow-lg'
                      : 'border-primary-300'
                  }`}
                >
                  {isCompleted ? (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    >
                      <Check className="w-5 h-5 text-white" strokeWidth={3} />
                    </motion.div>
                  ) : (
                    <span
                      className={`text-sm font-semibold ${
                        isCurrent ? 'text-white' : 'text-primary-500'
                      }`}
                    >
                      {index + 1}
                    </span>
                  )}
                </motion.div>

                <motion.div
                  animate={{
                    color: isCompleted || isCurrent ? '#000000' : '#6B7280',
                  }}
                  className="text-center"
                >
                  <h4
                    className={`text-xs font-semibold ${
                      isCurrent ? 'text-sephora-black' : ''
                    }`}
                  >
                    {step.label}
                  </h4>
                  {step.description && (
                    <p className="text-[10px] text-primary-500 mt-0.5 hidden sm:block">
                      {step.description}
                    </p>
                  )}
                </motion.div>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="flex-1 h-0.5 bg-primary-200 mx-2 -mt-12 relative overflow-hidden">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{
                      width: isCompleted ? '100%' : '0%',
                    }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-y-0 left-0 bg-accent-gold"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Simplified circular progress for loading states
export const CircularProgress = ({ progress = 0, size = 48 }: { progress?: number; size?: number }) => {
  const radius = (size - 4) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        className="transform -rotate-90"
        width={size}
        height={size}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
          className="text-primary-200"
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          className="text-accent-gold"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      {/* Progress text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold text-sephora-black">
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
};
