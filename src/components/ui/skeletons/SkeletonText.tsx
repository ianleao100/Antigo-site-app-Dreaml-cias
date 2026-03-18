
import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonTextProps {
  lines?: number;
  className?: string;
  lastLineWidth?: string;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({ lines = 1, className = "", lastLineWidth = "70%" }) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBase 
          key={i} 
          className={`h-4 ${i === lines - 1 && lines > 1 ? '' : 'w-full'}`} 
          style={{ width: i === lines - 1 && lines > 1 ? lastLineWidth : undefined }}
        />
      ))}
    </div>
  );
};
