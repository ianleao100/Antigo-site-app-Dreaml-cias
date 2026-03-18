import React from 'react';
import { ChefHat, Pizza, Package, Wine, Factory, Gift } from 'lucide-react';

interface Step0TypeSelectionProps {
    selectedType?: string;
    onSelect: (type: any) => void;
}

export const Step0TypeSelection: React.FC<Step0TypeSelectionProps> = ({ selectedType, onSelect }) => {
    const types = [
        { id: 'PREPARED', label: 'Preparado', desc: 'Produção em cozinha', icon: ChefHat },
        { id: 'PIZZA', label: 'Pizza', desc: 'Montagem de sabores', icon: Pizza },
        { id: 'READY', label: 'Pronta Entrega', desc: 'Pegar e levar', icon: Package },
        { id: 'COMBO', label: 'Combo', desc: 'Kits e ofertas especiais', icon: Gift },
        { id: 'DRINK', label: 'Bebida', desc: 'Bar e geladeira', icon: Wine },
        { id: 'INDUSTRIAL', label: 'Industrial', desc: 'Revenda de produtos', icon: Factory },
    ];

    return (
        <div className="flex flex-col h-full justify-center pb-10">
            <h3 className="text-xl font-black text-slate-900 dark:text-white text-center mb-8 uppercase tracking-tight">
                Qual o tipo deste produto?
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto w-full animate-[fadeIn_0.3s]">
                {types.map((t) => {
                    const isSelected = selectedType === t.id;
                    const Icon = t.icon;
                    return (
                        <button
                            key={t.id}
                            onClick={() => onSelect(t.id)}
                            className={`relative p-6 rounded-[24px] border-2 transition-all flex flex-col items-center justify-center gap-4 group active:scale-[0.98] ${
                                isSelected 
                                ? 'border-[#EA1D2C] bg-red-50/50 dark:bg-red-900/10 shadow-xl shadow-red-500/10 ring-1 ring-[#EA1D2C]' 
                                : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark hover:border-[#EA1D2C]/50 hover:shadow-lg'
                            }`}
                        >
                            <div className={`p-4 rounded-full transition-all ${
                                isSelected 
                                ? 'bg-[#EA1D2C] text-white shadow-lg shadow-red-500/30' 
                                : 'bg-gray-50 dark:bg-gray-800 text-slate-400 group-hover:text-[#EA1D2C] group-hover:bg-red-50'
                            }`}>
                                <Icon className="w-8 h-8 stroke-[1.5]" />
                            </div>
                            
                            <div className="text-center">
                                <h3 className={`text-base font-black mb-1 transition-colors ${isSelected ? 'text-[#EA1D2C]' : 'text-slate-900 dark:text-white'}`}>
                                    {t.label}
                                </h3>
                                <p className="text-xs font-medium text-slate-400 dark:text-gray-500 leading-tight">
                                    {t.desc}
                                </p>
                            </div>

                            {isSelected && (
                                <div className="absolute top-3 right-3 w-3 h-3 bg-[#EA1D2C] rounded-full shadow-sm animate-pulse"></div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};