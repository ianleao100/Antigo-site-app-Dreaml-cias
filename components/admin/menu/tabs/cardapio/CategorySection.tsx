import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../../../../../types';
import { Plus, Edit2, Trash2, ChevronDown, GripVertical, AlertTriangle, ArrowUp, ArrowDown, Layers, Check, X } from 'lucide-react';
import { formatCurrency } from '../../../../../shared/utils/mathEngine';
import { useAutoSave } from '../../../../../hooks/useAutoSave';
import { SaveIndicator } from '../../SaveIndicator';
import { storageService } from '../../../../../services/storageService';

interface CategorySectionProps {
  category: string; idx: number; totalCategories: number; products: Product[];
  isOrganizing?: boolean; isCollapsed: boolean; expandedProductIds: string[];
  onToggleCollapse: () => void; onToggleProductExpand: (id: string) => void;
  onRename: (old: string, next: string) => void; onDeleteCategory: (cat: string) => void;
  onAddNew: (cat: string) => void; onEditProduct: (p: Product) => void; onDeleteProduct: (p: Product) => void;
  onDropProduct: (pId: string, cat: string) => void; onDropCategory: (draggedIdx: number, targetIdx: number) => void;
  onMoveCategory: (idx: number, dir: 'up' | 'down') => void;
}

export const CategorySection: React.FC<CategorySectionProps> = (props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(props.category);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const { status, triggerSave } = useAutoSave();
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync tempName when prop changes (e.g. external update)
  useEffect(() => {
    if (!isEditing) setTempName(props.category);
  }, [props.category, isEditing]);

  const handleSave = () => {
    if (tempName.trim() && tempName !== props.category) {
        triggerSave(() => props.onRename(props.category, tempName));
    } else {
        setTempName(props.category); // Revert if empty or unchanged
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempName(props.category);
    setIsEditing(false);
  };

  const moveProduct = (idx: number, direction: 'up' | 'down') => {
      const newIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (newIdx < 0 || newIdx >= props.products.length) return;
      
      const allProducts = storageService.getProducts();
      const catProducts = [...props.products];
      const [moved] = catProducts.splice(idx, 1);
      catProducts.splice(newIdx, 0, moved);

      const otherProducts = allProducts.filter(p => p.category !== props.category);
      storageService.saveProducts([...otherProducts, ...catProducts]);
      window.dispatchEvent(new Event('storage'));
  };

  return (
    <div 
        onDragOver={(e) => { e.preventDefault(); setIsOver(true); }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(e) => { e.preventDefault(); setIsOver(false); const pId = e.dataTransfer.getData('productId'); const catIdx = e.dataTransfer.getData('categoryIndex'); if (pId) props.onDropProduct(pId, props.category); else if (catIdx) props.onDropCategory(parseInt(catIdx), props.idx); }}
        className={`bg-white dark:bg-surface-dark rounded-[32px] border-2 transition-all mx-2 overflow-hidden relative ${isOver ? 'border-[#EA1D2C] scale-[1.02] shadow-xl' : 'border-gray-100 dark:border-gray-800'}`}
    >
      <div className="absolute top-2 right-4 z-10"><SaveIndicator status={status} /></div>

      <div draggable={props.isOrganizing} onDragStart={(e) => e.dataTransfer.setData('categoryIndex', props.idx.toString())} className={`flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800 ${props.isOrganizing ? 'cursor-move bg-red-50/20' : ''}`}>
        <div className="flex items-center gap-3 w-full max-w-md">
          {props.isOrganizing ? (
            <div className="flex items-center gap-1 mr-2 shrink-0">
                <button onClick={() => props.onMoveCategory(props.idx, 'up')} disabled={props.idx === 0} className="p-1.5 text-[#EA1D2C] hover:bg-white rounded-lg disabled:opacity-20 transition-all"><ArrowUp className="size-4 stroke-[3]" /></button>
                <button onClick={() => props.onMoveCategory(props.idx, 'down')} disabled={props.idx === props.totalCategories - 1} className="p-1.5 text-[#EA1D2C] hover:bg-white rounded-lg disabled:opacity-20 transition-all"><ArrowDown className="size-4 stroke-[3]" /></button>
                <div className="ml-2 p-2.5 bg-red-100 dark:bg-red-900/30 text-[#EA1D2C] rounded-xl"><GripVertical className="size-5 stroke-[3]" /></div>
            </div>
          ) : (
            <button onClick={props.onToggleCollapse} className={`p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-[#EA1D2C] transition-all shrink-0 ${props.isCollapsed ? '-rotate-90' : ''}`}><ChevronDown className="w-5 h-5 stroke-[3]" /></button>
          )}
          <span className="w-1 h-6 bg-[#EA1D2C] rounded-full shrink-0"></span>
          
          {isEditing ? (
            <div className="relative flex-1 group">
                <input 
                    ref={inputRef}
                    autoFocus 
                    value={tempName} 
                    onChange={(e) => setTempName(e.target.value)} 
                    // Se clicar fora sem clicar no botão de salvar, cancela
                    onBlur={(e) => {
                        // Delay pequeno para permitir que o clique no botão Check seja processado antes do blur
                        setTimeout(() => {
                           if (document.activeElement !== inputRef.current && isEditing) {
                                handleCancel();
                           }
                        }, 150);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave();
                        if (e.key === 'Escape') handleCancel();
                    }} 
                    className="w-full text-base font-black bg-gray-50 border-2 border-[#EA1D2C] rounded-xl pl-4 pr-12 py-2 outline-none uppercase text-slate-900 shadow-sm" 
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                    <button 
                        onMouseDown={(e) => e.preventDefault()} // Previne blur ao clicar
                        onClick={handleSave} 
                        className="p-1 text-[#EA1D2C] hover:scale-110 transition-transform"
                    >
                        <Check className="w-6 h-6 stroke-[3]" />
                    </button>
                </div>
            </div>
          ) : (
            <h4 
                className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider cursor-pointer hover:text-[#EA1D2C] transition-colors truncate" 
                onClick={() => { setTempName(props.category); setIsEditing(true); }}
            >
                {props.category}
            </h4>
          )}
        </div>

        {!props.isOrganizing && (
          <div className="flex items-center gap-3 shrink-0 ml-4 mr-[18px]">
            <button onClick={() => props.onAddNew(props.category)} className="bg-white dark:bg-gray-900 border-2 border-[#EA1D2C] text-[#EA1D2C] px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 transition-all shadow-sm flex items-center gap-2 mr-2"><Plus className="size-4 stroke-[3]" /> Novo Produto</button>
            <div className="flex items-center gap-2">
                <button onClick={() => { setTempName(props.category); setIsEditing(true); }} className="p-2.5 text-[#EA1D2C] bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-[#EA1D2C] hover:text-white transition-all"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => setShowConfirmDelete(true)} className="p-2.5 text-[#EA1D2C] bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-[#EA1D2C] hover:text-white transition-all"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>

      {!props.isCollapsed && (
        <div className="p-4 space-y-3 bg-gray-50/30 dark:bg-black/10">
          {props.products.map((p, pIdx) => {
            const isExpanded = props.expandedProductIds.includes(p.id);
            return (
                <div key={p.id} className={`flex flex-col bg-white dark:bg-surface-dark rounded-2xl border-2 transition-all ${props.isOrganizing ? 'cursor-move hover:border-[#EA1D2C] hover:scale-[1.01]' : 'border-gray-100 dark:border-gray-800'}`}>
                    <div 
                        draggable={props.isOrganizing} 
                        onDragStart={(e) => { e.dataTransfer.setData('productId', p.id); e.dataTransfer.setData('sourceCategory', props.category); }} 
                        className="flex items-center justify-between px-6 py-4 shadow-sm"
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        {props.isOrganizing && (
                            <div className="flex items-center gap-1 mr-4 shrink-0">
                                <div className="flex flex-col gap-0.5">
                                    <button onClick={(e) => { e.stopPropagation(); moveProduct(pIdx, 'up'); }} disabled={pIdx === 0} className="p-1 text-[#EA1D2C] hover:bg-red-50 rounded disabled:opacity-20 transition-all"><ArrowUp className="size-3 stroke-[4]" /></button>
                                    <button onClick={(e) => { e.stopPropagation(); moveProduct(pIdx, 'down'); }} disabled={pIdx === props.products.length - 1} className="p-1 text-[#EA1D2C] hover:bg-red-50 rounded disabled:opacity-20 transition-all"><ArrowDown className="size-3 stroke-[4]" /></button>
                                </div>
                                <div className="p-2.5 bg-red-50 text-[#EA1D2C] rounded-lg border border-red-100"><GripVertical className="size-5 stroke-[3]" /></div>
                            </div>
                        )}
                        {!props.isOrganizing && (
                            <button onClick={() => props.onToggleProductExpand(p.id)} className={`p-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 text-slate-400 hover:text-[#EA1D2C] transition-all mr-3 shrink-0 ${!isExpanded ? '-rotate-90' : ''}`}><ChevronDown className="size-4 stroke-[3]" /></button>
                        )}
                        <img src={p.imageUrl} className="size-14 rounded-xl object-cover border border-gray-100 shrink-0" alt="" />
                        <div className="ml-5 flex-1 min-w-0 pr-4">
                            <span className="font-black text-sm text-slate-900 dark:text-white truncate block">{p.name}</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">{p.description}</p>
                        </div>
                        <div className="w-24 text-right shrink-0">
                            <span className="text-base font-black text-slate-700 dark:text-slate-300 font-display">{formatCurrency(p.price)}</span>
                        </div>
                      </div>
                      
                      {!props.isOrganizing && (
                          <div className="flex gap-2 ml-4 shrink-0">
                              <button onClick={() => props.onEditProduct(p)} className="p-2.5 text-[#EA1D2C] bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-[#EA1D2C] hover:text-white transition-all"><Edit2 className="w-4 h-4" /></button>
                              <button onClick={() => props.onDeleteProduct(p)} className="p-2.5 text-[#EA1D2C] bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-[#EA1D2C] hover:text-white transition-all"><Trash2 className="w-4 h-4" /></button>
                          </div>
                      )}
                    </div>

                    {isExpanded && !props.isOrganizing && (
                        <div className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-black/20 p-4 pl-[5.5rem] animate-[slideDown_0.2s]">
                            <div className="space-y-2">
                                 <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><Layers className="size-3" /> Complementos Vinculados</h5>
                                 {p.extraGroups && p.extraGroups.length > 0 ? (
                                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                         {p.extraGroups.map(group => (
                                             <div key={group.id} className="flex items-center justify-between p-2.5 bg-white dark:bg-surface-dark border border-gray-100 dark:border-gray-700 rounded-xl">
                                                 <span className="text-xs font-bold text-slate-700 dark:text-gray-300">{group.title}</span>
                                                 <span className="text-[9px] font-bold text-slate-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded uppercase">{group.type}</span>
                                             </div>
                                         ))}
                                     </div>
                                 ) : (<p className="text-xs text-slate-400 italic pl-1">Este produto não possui complementos.</p>)}
                            </div>
                        </div>
                    )}
                </div>
            );
          })}
        </div>
      )}

      {showConfirmDelete && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s]"><div className="bg-white dark:bg-surface-dark rounded-[32px] p-8 max-w-md w-full shadow-2xl text-center border-4 border-red-50 animate-[slideUp_0.3s]"><div className="size-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6"><AlertTriangle className="w-10 h-10 text-[#EA1D2C]" /></div><h3 className="text-2xl font-black text-slate-900 mb-2">Excluir Categoria?</h3><p className="text-sm font-medium text-slate-500 mb-8">Deseja excluir <b>"{props.category}"</b> e todos os seus itens?</p><div className="flex gap-3"><button onClick={() => setShowConfirmDelete(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-sm uppercase">Cancelar</button><button onClick={() => { props.onDeleteCategory(props.category); setShowConfirmDelete(false); }} className="flex-1 py-4 bg-[#EA1D2C] text-white rounded-2xl font-black text-sm uppercase shadow-lg">Sim, Excluir</button></div></div></div>
      )}
    </div>
  );
};