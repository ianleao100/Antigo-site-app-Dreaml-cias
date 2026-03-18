
import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonTableRowProps {
  cols?: number;
}

export const SkeletonTableRow: React.FC<SkeletonTableRowProps> = ({ cols = 5 }) => {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-8 py-6">
          <div className="flex items-center gap-3">
            {i === 0 && <SkeletonBase className="size-10 rounded-full shrink-0" />}
            <div className="flex flex-col gap-1 w-full">
              <SkeletonBase className="h-4 w-3/4" />
              {i === 0 && <SkeletonBase className="h-3 w-1/2" />}
            </div>
          </div>
        </td>
      ))}
    </tr>
  );
};
