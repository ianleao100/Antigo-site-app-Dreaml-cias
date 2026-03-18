import React, { useState, useRef, useEffect } from 'react';
import { ProductExtraGroup, ProductExtraItem } from '../../../types';
import { Plus, Trash2, ChevronDown, Minus, Edit2, AlertTriangle } from 'lucide-react';
import { useAutoSave } from '../../../hooks/useAutoSave';
import { ExtraItemRow } from './complementos/ExtraItemRow';

interface ExtraGroupCardProps {
    group: ProductExtraGroup;
    onUpdate: (updatedGroup: ProductExtraGroup) => void;
    onRemove: () => void;
    onAddItem: (name: string, price: number) => void;
    onToggleItem: (itemId: string) => void;
    dragHandle?: React.ReactNode;
}

export const ExtraGroupCard: React.FC<ExtraGroupCardProps> = ({ group, onUpdate, onRemove, onAddItem, onToggleItem, dragHandle }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [tempTitle, setTempTitle] = useState(group.title);
    const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
    
    // Estado unificado para exclusão (Grupo ou Item)
    const [pendingDelete, setPendingDelete] = useState<{ type: 'GROUP' | 'ITEM', id?: string } | null>(null);
    
    const titleInputRef = useRef<HTMLInputElement>(null);
    const { triggerSave } = useAutoSave();

    const save = (updated: ProductExtraGroup) => triggerSave(() => onUpdate(updated));

    useEffect(() => {
        if (isEditingTitle && titleInputRef.current) {
            titleInputRef.current.focus();
        }
    }, [isEditingTitle]);

    const handleTitleSave = () => {
        if (tempTitle.trim() && tempTitle !== group.title) {
            save({ ...group, title: tempTitle });
        } else {
            setTempTitle(group.title);
        }
        setIsEditingTitle(false);
    };

    const handleTitleCancel = () => {
        setTempTitle(group.title);
        setIsEditingTitle(false);
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setPendingDelete({ type: 'GROUP' });
    };

    const confirmDelete = () => {
        if (pendingDelete?.type === 'GROUP') {
            onRemove();
        } else if (pendingDelete?.type === 'ITEM' && pendingDelete.id) {
            triggerSave(() => onToggleItem(pendingDelete.id!));
        }
        setPendingDelete(null);
    };

    const updateRegra = (field: keyof ProductExtraGroup, val: any) => {
        let updates: any = { [field]: val };

        if (field === 'min') {
            if (val >= 1) updates.required = true;
            if (val > (group.max || 1)) updates.max = val;
        }

        if (field === 'required') {
            if (val === false) updates.min = 0;
            else if ((group.min || 0) === 0) updates.min = 1;
        }

        if (field === 'max') {
            if (val < (group.min || 0)) val = group.min || 0;
            updates.max = val;
        }

        save({ ...group, ...updates });
    };

    // --- Drag & Drop Handlers ---
    const handleDragStart = (e: React.DragEvent, itemId: string) => {
        setDraggedItemId(itemId);
        e.dataTransfer.effectAllowed = 'move';
        const img = new Image();
        img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';
        e.dataTransfer.setDragImage(img, 0, 0);
    };

    const handleDragOver = (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        if (!draggedItemId || draggedItemId === targetId) return;

        const items = [...group.items];
        const draggedIdx = items.findIndex(i => i.id === draggedItemId);
        const targetIdx = items.findIndex(i => i.id === targetId);

        if (draggedIdx === -1 || targetIdx === -1) return;

        const [movedItem] = items.splice(draggedIdx, 1);
        items.splice(targetIdx, 0, movedItem);

        onUpdate({ ...group, items });
    };

    const handleDragEnd = () => {
        setDraggedItemId(null);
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

    const InlineControl = ({ label, value, onChange, type = 'counter', min = 0, options }: { label: string, value?: any, onChange: (v: any) => void, type?: 'counter' | 'toggle' | 'select', min?: number, options?: { label: string, value: any }[] }) => (
        <div className="flex flex-col items-center justify-center gap-1 cursor-default" onClick={(e) => e.stopPropagation()}>
             <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider">{label}</span>
             {type === 'select' && options ? (
                 <div className="flex bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    {options.map((opt) => (
                        <button
                            key={String(opt.label)}
                            onClick={() => onChange(opt.value)}
                            className={`px-3 py-1 rounded-md text-[9px] font-black uppercase transition-all cursor-pointer ${
                                value === opt.value
                                ? 'bg-white dark:bg-surface-dark text-[#EA1D2C] shadow-sm border border-gray-200/50 dark:border-gray-600'
                                : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                 </div>
             ) : type === 'toggle' ? (
                 <div onClick={() => onChange(!value)} className={`w-8 h-5 rounded-full p-0.5 cursor-pointer transition-colors ${value ? 'bg-[#EA1D2C]' : 'bg-gray-200 dark:bg-gray-700'}`}>
                    <div className={`size-4 bg-white rounded-full shadow-sm transition-transform ${value ? 'translate-x-3' : 'translate-x-0'}`} />
                 </div>
             ) : (
                 <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-0.5 border border-gray-200 dark:border-gray-700">
                    <button onClick={() => onChange(Math.max(min, (value || 0) - 1))} className="size-5 flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 rounded text-slate-500 hover:text-[#EA1D2C] transition-colors cursor-pointer"><Minus className="size-2.5 stroke-[3]" /></button>
                    <span className="text-[10px] font-black w-5 text-center text-slate-900 dark:text-white cursor-default">{value}</span>
                    <button onClick={() => onChange((value || 0) + 1)} className="size-5 flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 rounded text-slate-500 hover:text-[#EA1D2C] transition-colors cursor-pointer"><Plus className="size-2.5 stroke-[3]" /></button>
                 </div>
             )}
        </div>
    );

    return (
        <div className="bg-white dark:bg-surface-dark rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden relative group transition-all hover:border-gray-300 dark:hover:border-gray-700">
            
            {/* Modal de Confirmação Centralizado */}
            {pendingDelete && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s]" onClick={() => setPendingDelete(null)}>
                    <div className="bg-white dark:bg-surface-dark p-8 rounded-[32px] shadow-2xl max-w-md w-full text-center border-4 border-red-50 dark:border-red-900/20 animate-[slideUp_0.3s]" onClick={e => e.stopPropagation()}>
                         <div className="size-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#EA1D2C] animate-bounce">
                            <AlertTriangle className="w-10 h-10 stroke-[1.5]" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                            {pendingDelete.type === 'GROUP' ? 'Excluir Grupo?' : 'Excluir Complemento?'}
                        </h3>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
                            {pendingDelete.type === 'GROUP' 
                                ? 'Atenção: Isso removerá o grupo e todos os itens vinculados. Esta ação não pode ser desfeita.' 
                                : 'Tem certeza que deseja remover este item da lista?'}
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setPendingDelete(null)}
                                className="flex-1 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-slate-600 dark:text-slate-300 rounded-2xl font-black text-sm uppercase tracking-wider transition-all"
                            >
                                Cancelar
                            </button>
                            <button 
                                onClick={confirmDelete}
                                className="flex-1 py-4 bg-[#EA1D2C] hover:bg-red-700 text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-red-500/20 transition-all active:scale-95"
                            >
                                Sim, Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="px-6 py-4 bg-white dark:bg-surface-dark flex items-center justify-between border-b border-gray-50 dark:border-gray-800 cursor-default">
                {/* Lado Esquerdo */}
                <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
                    {dragHandle && <div className="mr-2">{dragHandle}</div>}
                    <button 
                        onClick={() => setIsCollapsed(!isCollapsed)} 
                        className={`p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-[#EA1D2C] transition-all shrink-0 cursor-pointer ${isCollapsed ? '-rotate-90' : ''}`}
                    >
                        <ChevronDown className="size-4 stroke-[3]" />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                        {isEditingTitle ? (
                            <div className="flex items-center gap-2">
                                <input 
                                    ref={titleInputRef}
                                    value={tempTitle}
                                    onChange={(e) => setTempTitle(e.target.value)}
                                    onBlur={handleTitleSave}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleTitleSave();
                                        if (e.key === 'Escape') handleTitleCancel();
                                    }}
                                    className="font-black text-sm text-slate-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-b-2 border-[#EA1D2C] outline-none px-1 py-0.5 w-full cursor-text"
                                />
                            </div>
                        ) : (
                            <div 
                                className="flex flex-col cursor-pointer w-fit"
                                onClick={() => setIsCollapsed(!isCollapsed)}
                            >
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">{group.title}</h4>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="bg-red-50 dark:bg-red-900/20 text-[#EA1D2C] px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border border-red-100 dark:border-red-900/30">
                                        {getTypeLabel(group.type)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Lado Direito */}
                <div className="flex items-center gap-6 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-4 border-l border-gray-100 dark:border-gray-800 pl-6 cursor-default">
                        <InlineControl 
                            label="Regra" 
                            type="select" 
                            value={group.required} 
                            onChange={(v) => updateRegra('required', v)}
                            options={[
                                { label: 'Opcional', value: false },
                                { label: 'Obrigatório', value: true }
                            ]}
                        />
                        <div className="w-px h-6 bg-gray-100 dark:bg-gray-800"></div>
                        <InlineControl 
                            label="Mínimo" 
                            value={group.min || 0} 
                            onChange={(v) => updateRegra('min', v)} 
                        />
                        <InlineControl 
                            label="Máximo" 
                            value={group.max || 1} 
                            onChange={(v) => updateRegra('max', v)} 
                        />
                    </div>

                    <div className="flex items-center gap-2 border-l border-gray-100 dark:border-gray-800 pl-4">
                        <button 
                            onClick={() => { setTempTitle(group.title); setIsEditingTitle(true); }} 
                            className="p-2 text-[#EA1D2C] hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                            title="Editar Título"
                        >
                            <Edit2 className="size-4" />
                        </button>
                        <button 
                            onClick={handleDeleteClick} 
                            className="p-2 text-[#EA1D2C] hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                            title="Excluir Grupo"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    </div>
                </div>
            </div>

            {!isCollapsed && (
                <div className="p-6 space-y-4 animate-[fadeIn_0.2s] bg-gray-50/30 dark:bg-black/10 cursor-default">
                    <div className="space-y-2">
                        {group.items.map(item => (
                            <ExtraItemRow 
                                key={item.id} 
                                item={item} 
                                onUpdate={(f, v) => save({ ...group, items: group.items.map(i => i.id === item.id ? { ...i, [f]: v } : i) })} 
                                onDelete={() => setPendingDelete({ type: 'ITEM', id: item.id })} 
                                isDragging={draggedItemId === item.id}
                                onDragStart={(e) => handleDragStart(e, item.id)}
                                onDragOver={(e) => handleDragOver(e, item.id)}
                                onDragEnd={handleDragEnd}
                            />
                        ))}
                    </div>

                    <button onClick={() => triggerSave(() => onAddItem('Novo Complemento', 0))} className="w-full py-4 border-2 border-dashed border-gray-200 dark:border-gray-700 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 hover:border-[#EA1D2C]/30 hover:text-[#EA1D2C] transition-all flex items-center justify-center gap-2 active:scale-[0.99] cursor-pointer"><Plus className="size-4 stroke-[3]" /> ADICIONAR NOVO COMPLEMENTO</button>
                </div>
            )}
        </div>
    );
};