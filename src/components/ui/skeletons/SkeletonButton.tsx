
import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonButtonProps {
  className?: string;
  width?: string;
}

export const SkeletonButton: React.FC<SkeletonButtonProps> = ({ className = "", width = "w-full" }) => {
  return (
    <SkeletonBase className={`h-10 rounded-xl ${width} ${className}`} />
  );
};
