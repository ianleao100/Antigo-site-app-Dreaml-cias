
import React, { useState, useEffect, useCallback } from 'react';
import { ProductExtraGroup, ExtraGroupType } from '../../../../types';
import { PlusSquare, Plus, Layers, Search, X } from 'lucide-react';
import { extraGroupService } from '../../../../services/storage/extraGroupService';
import { ExtraGroupCard } from '../ExtraGroupCard';
import { GroupTypeSelector } from '../complementos/GroupTypeSelector';

interface ComplementosTabProps {
  searchTerm: string;
}

export const ComplementosTab: React.FC<ComplementosTabProps> = ({ searchTerm }) => {
  const [library, setLibrary] = useState<ProductExtraGroup[]>([]);
  const [isTypeSelectorOpen, setIsTypeSelectorOpen] = useState(false);

  const loadData = useCallback(() => {
    setLibrary(extraGroupService.getLibrary());
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, [loadData]);

  const handleCreateNew = (type: ExtraGroupType) => {
    extraGroupService.createNewEmpty(type);
    loadData();
    setIsTypeSelectorOpen(false);
  };

  const handleUpdateGroup = (updatedGroup: ProductExtraGroup) => {
    extraGroupService.saveGroup(updatedGroup);
    loadData();
  };

  const handleDeleteGroup = (groupId: string) => {
      try {
          // Exclusão direta (A confirmação visual já ocorreu no Modal do ExtraGroupCard)
          extraGroupService.deleteGroup(groupId);
          loadData(); // Atualiza a lista imediatamente
      } catch (error) {
          console.error("Erro ao excluir grupo:", error);
          alert("Não foi possível excluir o grupo. Tente novamente.");
      }
  };

  const filteredLibrary = library.filter(g => 
    g.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s]">
      <div className="flex items-center justify-between px-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
            <PlusSquare className="w-6 h-6 text-[#EA1D2C]" /> BIBLIOTECA DE COMPLEMENTOS
          </h3>
          <p className="text-xs font-bold text-slate-400 mt-1">Biblioteca central de grupos reutilizáveis em todo o cardápio.</p>
        </div>
        <button 
          onClick={() => setIsTypeSelectorOpen(true)} 
          className="bg-[#EA1D2C] text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 hover:bg-red-700 transition-all flex items-center gap-2 active:scale-95 whitespace-nowrap"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> NOVO GRUPO
        </button>
      </div>

      <div className="space-y-6 pb-20 px-2">
        {filteredLibrary.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-300 border-2 border-dashed border-gray-100 rounded-[48px]">
                <Layers className="size-20 opacity-10 mb-4" />
                <p className="font-black text-sm uppercase tracking-[0.2em]">Nenhum grupo encontrado</p>
            </div>
        ) : (
            filteredLibrary.map((group) => (
                <ExtraGroupCard 
                    key={group.id} 
                    group={group} 
                    onUpdate={handleUpdateGroup} 
                    onRemove={() => handleDeleteGroup(group.id)}
                    onAddItem={(name, price) => {
                        const updated = { ...group, items: [...group.items, { id: `it-${Date.now()}`, name, price }] };
                        handleUpdateGroup(updated);
                    }}
                    onToggleItem={(itemId) => {
                        const updated = { ...group, items: group.items.filter(i => i.id !== itemId) };
                        handleUpdateGroup(updated);
                    }}
                />
            ))
        )}
      </div>

      {isTypeSelectorOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-surface-dark rounded-[48px] p-12 max-w-7xl w-full shadow-2xl animate-[scaleIn_0.2s]">
                <div className="flex justify-between items-center mb-10 border-b border-gray-100 dark:border-gray-800 pb-6">
                    <div>
                        <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Novo Grupo de Complementos</h3>
                        <p className="text-slate-500 font-medium mt-1">Selecione o tipo de personalização para este grupo.</p>
                    </div>
                    <button onClick={() => setIsTypeSelectorOpen(false)} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-2xl text-slate-400 hover:text-red-500 transition-all hover:bg-red-50"><X className="w-8 h-8" /></button>
                </div>
                <GroupTypeSelector onSelect={handleCreateNew} />
            </div>
        </div>
      )}
    </div>
  );
};
