
import React from 'react';
import { SkeletonBase } from './SkeletonBase';
import { SkeletonText } from './SkeletonText';

interface SkeletonCardProps {
  variant?: 'ORDER' | 'PRODUCT' | 'SIMPLE';
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ variant = 'SIMPLE', className = "" }) => {
  if (variant === 'ORDER') {
    return (
      <div className={`bg-white dark:bg-surface-dark p-4 rounded-[24px] border border-gray-100 dark:border-gray-800 flex flex-col gap-3 ${className}`}>
        <div className="flex justify-between items-center">
          <SkeletonBase className="h-6 w-16" />
          <SkeletonBase className="h-5 w-12 rounded-lg" />
        </div>
        <div className="flex justify-between items-end">
          <div className="flex-1 pr-2 space-y-2">
            <SkeletonText lines={1} className="w-3/4" />
            <SkeletonText lines={1} className="w-1/2" />
          </div>
        </div>
        <div className="pt-3 border-t border-dashed border-gray-100 dark:border-gray-700 flex gap-2">
          <SkeletonBase className="h-8 flex-1 rounded-xl" />
          <SkeletonBase className="h-8 flex-[2] rounded-xl" />
        </div>
      </div>
    );
  }

  if (variant === 'PRODUCT') {
    return (
      <div className={`bg-white dark:bg-surface-dark p-4 rounded-[32px] border border-gray-50 dark:border-gray-800 flex flex-col ${className}`}>
        <SkeletonBase className="aspect-[4/3] w-full rounded-[24px] mb-4" />
        <div className="flex flex-col flex-1 px-1 gap-2">
          <SkeletonText lines={1} className="w-3/4 h-5" />
          <SkeletonText lines={2} className="w-full h-3" />
          <div className="mt-auto pt-2 flex justify-end">
             <SkeletonBase className="size-10 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return <SkeletonBase className={`h-32 w-full rounded-2xl ${className}`} />;
};
