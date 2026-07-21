import { motion } from 'framer-motion';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  count?: number;
}

export const Skeleton = ({
  className = '',
  variant = 'text',
  width,
  height,
  count = 1,
}: SkeletonProps) => {
  const baseClasses = 'bg-gradient-to-r from-primary-100 via-primary-200 to-primary-100 animate-pulse';

  const variantClasses = {
    text: 'rounded-md h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
  };

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  const skeletonElement = (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={style}
    />
  );

  if (count === 1) {
    return skeletonElement;
  }

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>{skeletonElement}</div>
      ))}
    </div>
  );
};

// Predefined skeleton layouts for common use cases
export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-primary-100 p-6 space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="flex-1 space-y-2">
        <Skeleton width="60%" />
        <Skeleton width="40%" />
      </div>
    </div>
    <Skeleton variant="rectangular" height={100} />
    <div className="flex gap-2">
      <Skeleton width={80} />
      <Skeleton width={80} />
      <Skeleton width={80} />
    </div>
  </div>
);

export const TableRowSkeleton = ({ columns = 4 }: { columns?: number }) => (
  <tr className="border-b border-primary-100">
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index} className="px-6 py-4">
        <Skeleton />
      </td>
    ))}
  </tr>
);

export const ListItemSkeleton = () => (
  <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-primary-100">
    <Skeleton variant="circular" width={40} height={40} />
    <div className="flex-1 space-y-2">
      <Skeleton width="70%" />
      <Skeleton width="40%" />
    </div>
    <Skeleton width={60} />
  </div>
);

export const DashboardWidgetSkeleton = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white/60 backdrop-blur-xl rounded-2xl border border-primary-100/50 p-8"
  >
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <Skeleton width="40%" height={24} />
          <Skeleton width="60%" height={16} />
        </div>
        <Skeleton variant="circular" width={48} height={48} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Skeleton width="50%" />
          <Skeleton variant="rectangular" height={60} />
        </div>
        <div className="space-y-2">
          <Skeleton width="50%" />
          <Skeleton variant="rectangular" height={60} />
        </div>
      </div>
    </div>
  </motion.div>
);
