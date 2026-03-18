
import React from 'react';
import { Plus, Edit2, Trash2, GripVertical, Layers } from 'lucide-react';

interface CategoriasTabProps {
  categories: string[];
  onOpenManager: () => void;
}

export const CategoriasTab: React.FC<CategoriasTabProps> = ({ categories, onOpenManager }) => {
  return (
    <div className="space-y-6 animate-[fadeIn_0.3s]">
      <div className="flex justify-between items-center px-4">
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#EA2831]" /> Biblioteca de Categorias
        </h3>
        <button onClick={onOpenManager} className="bg-[#EA2831] text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 transition-all flex items-center gap-2 active:scale-95">
          <Plus className="w-4 h-4 stroke-[3]" /> Gerenciar Estrutura
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, idx) => (
          <div key={cat} className="bg-white dark:bg-surface-dark p-6 rounded-[24px] border border-gray-100 shadow-sm flex items-center justify-between group hover:border-[#EA2831]/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="size-10 bg-red-50 rounded-xl flex items-center justify-center text-[#EA2831]">
                <span className="font-black text-xs">{idx + 1}</span>
              </div>
              <span className="font-black text-slate-700 dark:text-white">{cat}</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={onOpenManager} className="size-8 flex items-center justify-center bg-red-50 rounded-lg text-[#EA1D2C] hover:bg-[#EA1D2C] hover:text-white transition-all">
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
