
import React, { useState } from 'react';
import { ProductExtraGroup, ExtraGroupType } from '../../../../types';
import { Edit2, Trash2, Image as ImageIcon, ChevronDown } from 'lucide-react';
import { formatCurrency } from '../../../../shared/utils/mathEngine';

interface ExpandedGroupItemProps {
    group: ProductExtraGroup;
    onEdit: () => void;
    onDelete: () => void;
}

const getFullTypeLabel = (type?: ExtraGroupType) => {
    switch (type) {
        case 'INGREDIENTS': return 'Ingredientes';
        case 'SPECS': return 'Especificações';
        case 'CROSS_SELL': return 'Sugestão';
        case 'DISPOSABLES': return 'Descartáveis';
        default: return 'Geral';
    }
};

export const ExpandedGroupItem: React.FC<ExpandedGroupItemProps> = ({ group, onEdit, onDelete }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className="bg-white dark:bg-surface-dark rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden group">
            <div className="px-8 py-5 bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    {/* Seta de Recolher Padronizada */}
                    <button 
                        onClick={() => setIsCollapsed(!isCollapsed)} 
                        className={`p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-[#EA1D2C] transition-all ${isCollapsed ? '-rotate-90' : ''}`}
                    >
                        <ChevronDown className="w-5 h-5 stroke-[3]" />
                    </button>
                    
                    {/* Linha Vertical Vermelha */}
                    <span className="w-1 h-6 bg-[#EA1D2C] rounded-full"></span>

                    <div className="flex flex-col items-start ml-1">
                        <h4 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                            {group.title}
                        </h4>
                        <div className="mt-1 inline-flex px-2 py-0.5 rounded-md text-[9px] font-black uppercase border text-[#EA1D2C] bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30 w-fit">
                            {getFullTypeLabel(group.type)}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={onEdit} className="p-2 text-[#EA1D2C] hover:bg-red-50 rounded-lg transition-colors" title="Editar">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={onDelete} className="p-2 text-[#EA1D2C] hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                      <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {!isCollapsed && (
                <div className="p-6 animate-[fadeIn_0.2s_ease-out]">
                    <div className="flex flex-col gap-3">
                        {group.items.map(item => (
                            <div key={item.id} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl hover:border-[#EA1D2C]/30 shadow-sm transition-all w-full">
                                <div className="size-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-gray-100 flex items-center justify-center">
                                    {item.imageUrl ? (
                                        <img src={item.imageUrl} className="block w-full h-full object-cover" alt="" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <ImageIcon className="w-6 h-6" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 flex justify-between items-center pr-4">
                                    <p className="text-sm font-black text-slate-700 dark:text-gray-200 truncate">{item.name}</p>
                                    <p className={`text-sm font-black whitespace-nowrap font-display ${item.price === 0 ? 'text-[#2E7D32] uppercase' : 'text-[#374151] dark:text-slate-300'}`}>
                                        {item.price > 0 ? `+ ${formatCurrency(item.price)}` : 'Grátis'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
