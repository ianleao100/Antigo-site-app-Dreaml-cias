
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, Check, X, Layers, GripVertical, Package, ChevronRight } from 'lucide-react';
import { BaseModal } from '../../ui/BaseModal';
import { storageService } from '../../../services/storageService';
import { Product } from '../../../types';
import { formatCurrency } from '../../../shared/utils/mathEngine';

interface CategoryManagerModalProps {
    categories: string[];
    onClose: () => void;
    onProductsUpdate?: () => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({ onClose, onProductsUpdate }) => {
    const [localCategories, setLocalCategories] = useState<string[]>([]);
    const [localProducts, setLocalProducts] = useState<Product[]>([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editingValue, setEditingValue] = useState('');
    const [draggedType, setDraggedType] = useState<'CATEGORY' | 'PRODUCT' | null>(null);
    const [draggedId, setDraggedId] = useState<string | null>(null);

    const loadData = useCallback(() => {
        setLocalCategories(storageService.getCategories());
        setLocalProducts(storageService.getProducts());
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const handleSave = () => {
        storageService.saveCategories(localCategories);
        storageService.saveProducts(localProducts);
        if (onProductsUpdate) onProductsUpdate();
        onClose();
    };

    const onDragStart = (e: React.DragEvent, type: 'CATEGORY' | 'PRODUCT', id: string) => {
        setDraggedType(type);
        setDraggedId(id);
        e.dataTransfer.setData('type', type);
        e.dataTransfer.setData('id', id);
    };

    const onDropOnCategory = (targetCategory: string, index: number) => {
        if (draggedType === 'PRODUCT' && draggedId) {
            setLocalProducts(prev => prev.map(p => p.id === draggedId ? { ...p, category: targetCategory } : p));
        } else if (draggedType === 'CATEGORY' && draggedId) {
            const items = [...localCategories];
            const fromIdx = items.indexOf(draggedId);
            items.splice(fromIdx, 1);
            items.splice(index, 0, draggedId);
            setLocalCategories(items);
        }
        setDraggedId(null);
        setDraggedType(null);
    };

    return (
        <BaseModal onClose={onClose} className="max-w-6xl" hideCloseButton={true}>
            <div className="bg-white dark:bg-surface-dark rounded-[32px] overflow-hidden flex flex-col max-h-[85vh]">
                <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-surface-dark sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-50 dark:bg-red-900/20 p-2.5 rounded-xl text-[#EA2831]"><Layers className="w-6 h-6" /></div>
                        <div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Estrutura do Cardápio</h3>
                            <p className="text-xs font-bold text-slate-400 mt-1">Arraste itens para reordenar ou trocar categorias</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-xl hover:text-red-500 transition-colors"><X className="w-5 h-5" /></button>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar p-8 pt-6 space-y-6 bg-gray-50/50 dark:bg-black/20 min-h-[400px]">
                    <div className="flex gap-2 bg-white dark:bg-surface-dark p-3 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Nova categoria..." className="flex-1 bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 font-bold text-sm focus:ring-1 focus:ring-[#EA2831]" />
                        <button onClick={() => { if(!newCategoryName) return; setLocalCategories([newCategoryName, ...localCategories]); setNewCategoryName(''); }} className="bg-[#EA2831] text-white px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">Criar</button>
                    </div>

                    <div className="space-y-6">
                        {localCategories.map((cat, idx) => (
                            <div key={cat} 
                                onDragOver={(e) => e.preventDefault()} 
                                onDrop={() => onDropOnCategory(cat, idx)}
                                className={`space-y-3 p-4 rounded-[24px] border-2 transition-all ${draggedType === 'PRODUCT' ? 'border-dashed border-red-200 bg-red-50/30 scale-[1.01]' : 'border-transparent bg-white dark:bg-surface-dark shadow-sm'}`}
                            >
                                <div draggable onDragStart={(e) => onDragStart(e, 'CATEGORY', cat)} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <GripVertical className="w-5 h-5 text-slate-300 cursor-grab active:cursor-grabbing group-hover:text-[#EA2831]" />
                                        {editingIndex === idx ? (
                                            <input value={editingValue} onChange={e => setEditingValue(e.target.value)} autoFocus className="bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-2 py-1 font-bold text-sm focus:ring-0" onBlur={() => setEditingIndex(null)} onKeyDown={e => e.key === 'Enter' && (setLocalCategories(localCategories.map((c, i) => i === idx ? editingValue : c)), setEditingIndex(null))} />
                                        ) : (
                                            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">{cat}</h4>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => { setEditingIndex(idx); setEditingValue(cat); }} className="p-1.5 text-slate-400 hover:text-[#EA2831]"><Edit2 className="w-4 h-4" /></button>
                                        <button onClick={() => setLocalCategories(localCategories.filter(c => c !== cat))} className="p-1.5 text-slate-400 hover:text-[#EA2831]"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                </div>

                                <div className="pl-8 space-y-2">
                                    {localProducts.filter(p => p.category === cat).map(product => (
                                        <div key={product.id} draggable onDragStart={(e) => onDragStart(e, 'PRODUCT', product.id)} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-[#EA2831]/40 transition-all cursor-grab active:cursor-grabbing group/item">
                                            <GripVertical className="w-4 h-4 text-slate-300 group-hover/item:text-[#EA2831]" />
                                            <img src={product.imageUrl} className="size-8 rounded-lg object-cover" alt="" />
                                            <span className="flex-1 text-xs font-bold text-slate-600 dark:text-gray-300 truncate">{product.name}</span>
                                            <span className="text-[10px] font-black text-slate-400 font-display">{formatCurrency(product.price)}</span>
                                        </div>
                                    ))}
                                    {localProducts.filter(p => p.category === cat).length === 0 && (
                                        <div className="py-4 text-center border border-dashed border-gray-200 dark:border-gray-700 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest">Categoria Vazia</div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark flex justify-end gap-3 z-20">
                    <button onClick={onClose} className="px-8 py-4 font-black text-xs text-slate-400 uppercase tracking-widest hover:text-slate-600">Descartar</button>
                    <button onClick={handleSave} className="bg-[#EA2831] text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-500/20 active:scale-95 transition-all">SALVAR ALTERAÇÕES</button>
                </div>
            </div>
        </BaseModal>
    );
};
