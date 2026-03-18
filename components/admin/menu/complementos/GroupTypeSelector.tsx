import React from 'react';
import { Carrot, ClipboardList, Sparkles, Package, ChevronRight, Tag } from 'lucide-react';
import { ExtraGroupType } from '../../../../types';

interface GroupTypeSelectorProps {
    onSelect: (type: ExtraGroupType) => void;
}

const TYPES = [
    { 
        id: 'INGREDIENTS' as ExtraGroupType, 
        label: 'Ingredientes', 
        tag: 'COMPOSIÇÃO',
        desc: 'Adicione ou remova itens da receita base.',
        examples: 'Ex: Pães, carnes, molhos, queijos.',
        icon: Carrot
    },
    { 
        id: 'SPECS' as ExtraGroupType, 
        label: 'Especificações', 
        tag: 'PREPARO',
        desc: 'Instruções obrigatórias sobre o produto.',
        examples: 'Ex: Ponto da carne, temperatura, cortes.',
        icon: ClipboardList
    },
    { 
        id: 'CROSS_SELL' as ExtraGroupType, 
        label: 'Sugestão', 
        tag: 'ESTRATÉGIA',
        desc: 'Aumente o ticket com sugestões extras.',
        examples: 'Ex: Batata grande, bebida extra, sobremesa.',
        icon: Sparkles
    },
    { 
        id: 'DISPOSABLES' as ExtraGroupType, 
        label: 'Descartáveis', 
        tag: 'OPERACIONAL',
        desc: 'Itens não alimentícios para envio.',
        examples: 'Ex: Talheres, guardanapos, sachês.',
        icon: Package
    }
];

export const GroupTypeSelector: React.FC<GroupTypeSelectorProps> = ({ onSelect }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TYPES.map((type) => (
                <button
                    key={type.id}
                    onClick={() => onSelect(type.id)}
                    className="relative flex items-start gap-6 p-10 rounded-[32px] border-2 border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark hover:border-[#EA1D2C] hover:bg-red-50/10 transition-all text-left group active:scale-[0.99] shadow-sm hover:shadow-xl hover:shadow-red-500/10"
                >
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-[20px] text-[#EA1D2C] group-hover:scale-110 transition-transform shadow-inner shrink-0">
                        <type.icon className="w-8 h-8 stroke-[1.5]" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="bg-[#EA1D2C] text-white text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-sm">
                                {type.tag}
                            </span>
                        </div>
                        
                        <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2 group-hover:text-[#EA1D2C] transition-colors leading-tight">
                            {type.label}
                        </h4>
                        
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed mb-1">
                            {type.desc}
                        </p>
                        <p className="text-xs font-bold text-slate-400 dark:text-slate-500 italic">
                            {type.examples}
                        </p>
                    </div>

                    <div className="self-center p-2 rounded-full bg-gray-50 dark:bg-gray-800 group-hover:bg-[#EA1D2C] transition-colors">
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-white" />
                    </div>
                </button>
            ))}
        </div>
    );
};