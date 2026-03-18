import React from 'react';

interface SkeletonBaseProps {
  className?: string;
  style?: React.CSSProperties;
}

export const SkeletonBase: React.FC<SkeletonBaseProps> = ({ className = "", style }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`} style={style}></div>
);