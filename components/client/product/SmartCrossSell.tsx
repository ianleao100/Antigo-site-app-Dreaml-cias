
import React from 'react';
import { Sparkles, Plus } from 'lucide-react';
import { ProductExtraGroup, ProductExtraItem } from '../../../types';
import { formatCurrency } from '../../../shared/utils/mathEngine';

interface SmartCrossSellProps {
    productName: string;
    customText?: string;
    crossSellGroup: ProductExtraGroup;
    selectedItems: string[];
    onToggle: (itemId: string) => void;
}

export const SmartCrossSell: React.FC<SmartCrossSellProps> = ({ 
    productName, customText, crossSellGroup, selectedItems, onToggle 
}) => {
    const phrase = customText 
        ? customText.replace('[Nome do Produto]', productName)
        : `Clientes que pediram este ${productName} também amaram:`;

    return (
        <div className="mb-8 animate-[fadeIn_0.5s] bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/10 dark:to-orange-900/10 p-6 rounded-[2rem] border border-red-100 dark:border-red-900/20">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white dark:bg-surface-dark rounded-xl shadow-sm text-[#EA1D2C]"><Sparkles className="w-5 h-5 fill-current" /></div>
                <p className="text-sm font-black text-slate-800 dark:text-white leading-tight">{phrase}</p>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {crossSellGroup.items.map(item => {
                    const isSelected = selectedItems.includes(item.id);
                    return (
                        <div 
                            key={item.id}
                            onClick={() => onToggle(item.id)}
                            className={`shrink-0 w-[140px] flex flex-col gap-2 p-3 rounded-2xl border-2 transition-all cursor-pointer ${isSelected ? 'bg-white dark:bg-surface-dark border-[#EA1D2C] shadow-lg' : 'bg-white/50 border-transparent hover:border-red-200'}`}
                        >
                            <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                                {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><Sparkles className="w-6 h-6" /></div>}
                                {isSelected && <div className="absolute inset-0 bg-[#EA1D2C]/10 flex items-center justify-center"><div className="bg-[#EA1D2C] text-white p-1.5 rounded-full"><Plus className="w-4 h-4 rotate-45" /></div></div>}
                            </div>
                            <div className="flex flex-col gap-0.5 px-0.5">
                                <p className="text-[11px] font-black text-slate-800 dark:text-white line-clamp-1">{item.name}</p>
                                <p className="text-[10px] font-black text-[#EA1D2C]">{formatCurrency(item.price)}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
