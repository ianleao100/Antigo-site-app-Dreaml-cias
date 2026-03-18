
import React from 'react';
import { ProductExtraGroup } from '../../../../types';
import { Package, ChevronRight, Image as ImageIcon } from 'lucide-react';

interface GroupLibraryCardProps {
  group: ProductExtraGroup;
  onClick: () => void;
}

export const GroupLibraryCard: React.FC<GroupLibraryCardProps> = ({ group, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-surface-dark p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col gap-5 cursor-pointer hover:border-[#EA1D2C]/40 hover:shadow-md transition-all group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="size-12 bg-red-50 dark:bg-red-900/10 rounded-2xl flex items-center justify-center text-[#EA1D2C]">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="font-black text-slate-900 dark:text-white text-lg leading-tight">{group.title}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{group.items.length} itens cadastrados</p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-[#EA1D2C] transition-colors" />
      </div>

      <div className="flex gap-2 overflow-hidden">
        {group.items.slice(0, 5).map((item, idx) => (
          <div key={item.id} className="relative size-12 rounded-xl overflow-hidden bg-slate-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shrink-0">
            {item.imageUrl ? (
              <img src={item.imageUrl} className="w-full h-full object-cover" alt="" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <ImageIcon className="w-4 h-4" />
              </div>
            )}
            {idx === 4 && group.items.length > 5 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-black text-[10px]">
                +{group.items.length - 4}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
