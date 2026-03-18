import React from 'react';
import { ProductExtraGroup, ProductExtraItem, ExtraGroupType } from '../../../types';
import { Plus, Layers, Carrot, ClipboardList, Sparkles, Package } from 'lucide-react';
import { ExtraGroupCard } from './ExtraGroupCard';

interface ProductExtrasTabProps {
    groups: ProductExtraGroup[];
    setGroups: (groups: ProductExtraGroup[]) => void;
}

const GROUP_TYPES: { id: ExtraGroupType; label: string; icon: any }[] = [
    { id: 'INGREDIENTS', label: 'Ingredientes', icon: Carrot },
    { id: 'SPECS', label: 'Especificações', icon: ClipboardList },
    { id: 'CROSS_SELL', label: 'Sugestão', icon: Sparkles },
    { id: 'DISPOSABLES', label: 'Descartáveis', icon: Package }
];

export const ProductExtrasTab: React.FC<ProductExtrasTabProps> = ({ groups, setGroups }) => {

    const addGroup = (title: string, type: ExtraGroupType) => {
        const newGroup: ProductExtraGroup = {
            id: `group-${Date.now()}`,
            title,
            items: [],
            type,
            required: false,
            min: 0,
            max: 1
        };
        setGroups([...groups, newGroup]);
    };

    const updateGroup = (updatedGroup: ProductExtraGroup) => {
        setGroups(groups.map(g => g.id === updatedGroup.id ? updatedGroup : g));
    };

    const addItemToGroup = (groupId: string, name: string, price: number) => {
        const newItem: ProductExtraItem = { id: `item-${Date.now()}`, name, price };
        setGroups(groups.map(g => g.id === groupId ? { ...g, items: [...g.items, newItem] } : g));
    };

    const toggleItemInGroup = (groupId: string, itemId: string) => {
        setGroups(groups.map(g => g.id === groupId ? { ...g, items: g.items.filter(i => i.id !== itemId) } : g));
    };

    return (
        <div className="flex flex-col gap-6 animate-[fadeIn_0.3s]">
             <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#EA1D2C]" />
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Complementos do Produto</h3>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                 <div className="lg:col-span-1 space-y-4">
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">+ Novo Grupo</p>
                     <div className="flex flex-col gap-3">
                        {GROUP_TYPES.map(type => (
                            <button key={type.id} onClick={() => addGroup(type.label, type.id)} className="flex items-center gap-3 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark hover:border-[#EA1D2C] hover:shadow-md transition-all group text-left">
                                <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-xl text-[#EA1D2C] group-hover:scale-110 transition-transform"><type.icon className="w-4 h-4" /></div>
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-[#EA1D2C]">{type.label}</span>
                                <Plus className="w-3 h-3 text-slate-300 ml-auto group-hover:text-[#EA1D2C]" />
                            </button>
                        ))}
                     </div>
                 </div>

                 <div className="lg:col-span-3 flex flex-col gap-4">
                    {groups.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-3xl bg-gray-50/50 dark:bg-black/20">
                            <Layers className="w-12 h-12 mb-3 opacity-20" />
                            <p className="text-sm font-bold uppercase tracking-wide">Nenhum grupo configurado</p>
                        </div>
                    ) : (
                        groups.map((group) => (
                            <ExtraGroupCard key={group.id} group={group} onUpdate={updateGroup} onRemove={() => setGroups(groups.filter(g => g.id !== group.id))} onToggleItem={(itemId) => toggleItemInGroup(group.id, itemId)} onAddItem={(name, price) => addItemToGroup(group.id, name, price)} />
                        ))
                    )}
                 </div>
            </div>
        </div>
    );
};