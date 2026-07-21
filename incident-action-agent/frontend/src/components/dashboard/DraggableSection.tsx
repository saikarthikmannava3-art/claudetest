import React, { useState } from 'react';
import { GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';

interface DraggableSectionProps {
  id: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  onDragStart?: (id: string) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (id: string) => void;
  isDragging?: boolean;
  className?: string;
}

export const DraggableSection: React.FC<DraggableSectionProps> = ({
  id,
  title,
  subtitle,
  badge,
  children,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging = false,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    onDragStart?.(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    onDragOver?.(e);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    onDrop?.(id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        bg-white rounded-xl border border-gray-200
        transition-all duration-200
        ${isDragging ? 'opacity-40 scale-95' : 'opacity-100 scale-100'}
        ${isHovered ? 'shadow-lg border-teams-purple/30' : 'shadow-sm'}
        ${className}
      `}
    >
      {/* Drag Handle Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b border-gray-100 cursor-grab active:cursor-grabbing"
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex items-center space-x-3 flex-1">
          <div
            className={`
              transition-all duration-200
              ${isHovered ? 'text-teams-purple opacity-100' : 'text-gray-400 opacity-0'}
            `}
          >
            <GripVertical className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-semibold text-gray-900">{title}</h3>
              {badge && <div>{badge}</div>}
            </div>
            {subtitle && (
              <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {children}
      </div>
    </motion.div>
  );
};
