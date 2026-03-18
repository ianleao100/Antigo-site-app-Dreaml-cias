import React, { useState, useEffect } from 'react';
import { Product, ProductExtraGroup, ExtraGroupType } from '../../../../types';
import { Check, Plus, X, Tag, Carrot, ClipboardList, Sparkles, Package, Layers, GripVertical, Library } from 'lucide-react';
import { ExtraGroupCard } from '../ExtraGroupCard';
import { storageService } from '../../../../services/storageService';
import { extraGroupService } from '../../../../services/storage/extraGroupService';

interface Step3CategoryComplementsProps {
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
    categories: string[];
}

const GROUP_TYPES: { id: ExtraGroupType; label: string; desc: string; icon: any }[] = [
    { id: 'INGREDIENTS', label: 'Ingredientes', desc: 'Gestão de insumos e adicionais.', icon: Carrot },
    { id: 'SPECS', label: 'Especificações', desc: 'Ponto da carne, tamanho, etc.', icon: ClipboardList },
    { id: 'CROSS_SELL', label: 'Sugestão', desc: 'Ofertas incrementais.', icon: Sparkles },
    { id: 'DISPOSABLES', label: 'Descartáveis', desc: 'Talheres, guardanapos.', icon: Package }
];

export const Step3CategoryComplements: React.FC<Step3CategoryComplementsProps> = ({ formData, onChange, categories: initialCategories }) => {
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [localCategories, setLocalCategories] = useState<string[]>(initialCategories); // Estado local para atualização instantânea
    const [isTypeSelectorOpen, setIsTypeSelectorOpen] = useState(false);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [library, setLibrary] = useState<ProductExtraGroup[]>([]);

    useEffect(() => { 
        setLibrary(extraGroupService.getLibrary());
        setLocalCategories(initialCategories); // Sync inicial
    }, [initialCategories]);

    const handleCreateCategory = () => {
        if (!newCategoryName.trim()) return;
        
        // 1. Salva no storage global
        storageService.addCategory(newCategoryName);
        
        // 2. Atualiza estado local instantaneamente
        const updatedCats = [newCategoryName, ...localCategories];
        setLocalCategories(updatedCats);
        
        // 3. Seleciona a nova categoria no produto
        onChange('category', newCategoryName);
        
        // 4. Limpa e fecha input
        setNewCategoryName('');
        setIsCreatingCategory(false);
    };

    const handleAddGroup = (type: ExtraGroupType) => {
        const newGroup: ProductExtraGroup = { id: `group-${Date.now()}`, title: GROUP_TYPES.find(t => t.id === type)?.label || 'Novo Grupo', items: [], type, required: false, min: 0, max: 1 };
        const updated = [...(formData.extraGroups || []), newGroup];
        onChange('extraGroups', updated);
        setIsTypeSelectorOpen(false);
    };

    const handleDragStart = (e: React.DragEvent, id: string) => {
        e.dataTransfer.effectAllowed = 'move';
        // Remove a imagem fantasma padrão do drag (Drag Preview) para evitar duplicação visual
        const img = new Image();
        img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';
        e.dataTransfer.setDragImage(img, 0, 0);
        setDraggedId(id);
    };

    const handleDragOver = (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        if (!draggedId || draggedId === targetId) return;
        const groups = [...(formData.extraGroups || [])];
        const draggedIdx = groups.findIndex(g => g.id === draggedId);
        const targetIdx = groups.findIndex(g => g.id === targetId);
        const [removed] = groups.splice(draggedIdx, 1);
        groups.splice(targetIdx, 0, removed);
        onChange('extraGroups', groups);
    };

    const handleDragEnd = () => {
        setDraggedId(null);
    };

    const getTypeLabel = (type?: string) => {
        switch (type) {
            case 'INGREDIENTS': return 'Ingredientes';
            case 'SPECS': return 'Especificações';
            case 'CROSS_SELL': return 'Sugestão';
            case 'DISPOSABLES': return 'Descartáveis';
            default: return 'Geral';
        }
    };

    return (
        <div className="flex flex-col gap-6 animate-[fadeIn_0.3s]">
            <div className="bg-white dark:bg-surface-dark p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2"><Tag className="w-4 h-4 text-[#EA1D2C]" /><h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Categoria</h3></div>
                    {!isCreatingCategory ? (
                        <button 
                            onClick={() => setIsCreatingCategory(true)} 
                            className="flex items-center gap-2 px-6 py-3 bg-[#EA1D2C] text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-red-500/20 transition-all hover:bg-red-700 active:scale-95 whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4 stroke-[3]" /> Criar Nova Categoria
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-xl border-2 border-[#EA1D2C]"><input autoFocus value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()} placeholder="Nome..." className="bg-transparent border-none text-xs font-bold focus:ring-0 w-32" /><Check className="w-4 h-4 text-green-500 cursor-pointer" onClick={handleCreateCategory} /></div>
                    )}
                </div>
                <div className="flex flex-wrap gap-2.5">
                    {localCategories.map(cat => (
                        <button key={cat} onClick={() => onChange('category', cat)} className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${formData.category === cat ? 'border-[#EA1D2C] bg-red-50 text-[#EA1D2C]' : 'border-gray-200 text-slate-500 bg-white hover:border-[#EA1D2C]'}`}>{cat}</button>
                    ))}
                </div>
            </div>

            <div className="bg-white dark:bg-surface-dark rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col p-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] flex items-center gap-2"><Layers className="w-4 h-4 text-[#EA1D2C]" /> Complementos</h3>
                    <div className="flex flex-row gap-3">
                        <button onClick={() => setIsTypeSelectorOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-[#EA1D2C] text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-red-500/20 transition-all hover:bg-red-700 active:scale-95 whitespace-nowrap"> <Plus className="w-4 h-4 stroke-[3]" /> Criar Novo Grupo </button>
                        <button onClick={() => setIsLibraryOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#EA1D2C] text-[#EA1D2C] rounded-xl font-black text-[10px] uppercase tracking-widest transition-all hover:bg-red-50 active:scale-95 whitespace-nowrap shadow-sm"> <Library className="w-4 h-4" /> Vincular Existente </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {formData.extraGroups && formData.extraGroups.length > 0 ? (
                        formData.extraGroups.map(group => (
                             <div key={group.id} draggable onDragStart={(e) => handleDragStart(e, group.id)} onDragOver={(e) => handleDragOver(e, group.id)} onDragEnd={() => setDraggedId(null)}>
                                <ExtraGroupCard 
                                    group={group} 
                                    onUpdate={(updated) => onChange('extraGroups', formData.extraGroups?.map(g => g.id === updated.id ? updated : g) || [])} 
                                    onRemove={() => onChange('extraGroups', formData.extraGroups?.filter(g => g.id !== group.id) || [])} 
                                    onToggleItem={(itemId) => onChange('extraGroups', formData.extraGroups?.map(g => g.id === group.id ? { ...g, items: g.items.filter(i => i.id !== itemId) } : g) || [])} 
                                    onAddItem={(name, price) => onChange('extraGroups', formData.extraGroups?.map(g => g.id === group.id ? { ...g, items: [...g.items, { id: `it-${Date.now()}`, name, price }] } : g) || [])}
                                    dragHandle={<GripVertical className="w-5 h-5 text-slate-300 hover:text-[#EA1D2C] cursor-grab active:cursor-grabbing" />}
                                />
                             </div>
                        ))
                    ) : (
                        <div className="h-48 flex flex-col items-center justify-center text-slate-300 opacity-50 p-10 text-center border-2 border-dashed border-gray-100 rounded-3xl"><Layers className="w-16 h-16 mb-4" /><p className="text-xs font-black uppercase tracking-widest">Nenhum complemento adicionado</p></div>
                    )}
                </div>
            </div>

            {isTypeSelectorOpen && (
                <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"><div className="bg-white dark:bg-surface-dark rounded-[32px] p-8 max-w-2xl w-full shadow-2xl animate-[scaleIn_0.2s]"><div className="flex justify-between items-center mb-8"><h3 className="text-xl font-black text-slate-900">Novo Grupo</h3><button onClick={() => setIsTypeSelectorOpen(false)} className="p-2 bg-gray-100 rounded-full text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{GROUP_TYPES.map(type => (<button key={type.id} onClick={() => handleAddGroup(type.id)} className="flex items-start gap-4 p-5 rounded-[24px] border-2 border-gray-100 hover:border-[#EA1D2C] hover:bg-red-50/30 transition-all text-left group"><div className="p-3 bg-gray-50 rounded-2xl text-slate-400 group-hover:bg-[#EA1D2C] group-hover:text-white transition-all"><type.icon className="w-6 h-6" /></div><div className="flex-1"><p className="font-black text-slate-900 mb-1 group-hover:text-[#EA1D2C]">{type.label}</p><p className="text-[10px] font-medium text-slate-400 leading-relaxed">{type.desc}</p></div></button>))}</div></div></div>
            )}

            {isLibraryOpen && (
                <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"><div className="bg-white dark:bg-surface-dark rounded-[32px] p-8 max-w-3xl w-full shadow-2xl animate-[scaleIn_0.2s] flex flex-col max-h-[80vh]"><div className="flex justify-between items-center mb-6"><h3 className="text-xl font-black text-slate-900">Biblioteca de Complementos</h3><button onClick={() => setIsLibraryOpen(false)} className="p-2 bg-gray-100 rounded-full text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button></div><div className="flex-1 overflow-y-auto space-y-3 no-scrollbar">{library.map(libGroup => (<button key={libGroup.id} onClick={() => { const newGroup = { ...libGroup, id: `group-${Date.now()}` }; onChange('extraGroups', [...(formData.extraGroups || []), newGroup]); setIsLibraryOpen(false); }} className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-red-50 border-2 border-transparent hover:border-[#EA1D2C] rounded-2xl transition-all group text-left"><div className="flex items-center gap-4"><div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform"><Plus className="w-5 h-5 text-[#EA1D2C]" /></div><div className="flex flex-col"><span className="font-black text-slate-800">{libGroup.title}</span><span className="text-[10px] font-bold text-slate-400 uppercase">{libGroup.items.length} itens • {getTypeLabel(libGroup.type)}</span></div></div><Check className="w-5 h-5 text-[#EA1D2C] opacity-0 group-hover:opacity-100 transition-opacity" /></button>))}</div></div></div>
            )}
        </div>
    );
};