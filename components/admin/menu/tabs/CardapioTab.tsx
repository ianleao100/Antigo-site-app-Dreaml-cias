import React, { useState, useEffect } from 'react';
import { Product } from '../../../../types';
import { Plus, BookOpen, ArrowUpDown } from 'lucide-react';
import { CategorySection } from './cardapio/CategorySection';
import { CategoryManagerModal } from '../CategoryManagerModal';
import { storageService } from '../../../../services/storageService';

interface CardapioTabProps {
  categories: string[];
  products: Product[];
  searchTerm: string;
  isOrganizing?: boolean;
  onRenameCategory: (old: string, next: string) => void;
  onDeleteCategory: (cat: string) => void;
  onAddNewInCategory: (cat: string) => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onMoveCategory: (idx: number, dir: 'up' | 'down') => void;
  onAddCategory: () => void;
  onStartOrganizing: () => void;
}

export const CardapioTab: React.FC<CardapioTabProps> = (props) => {
  const [collapsedCategories, setCollapsedCategories] = useState<string[]>([]);
  const [expandedProducts, setExpandedProducts] = useState<string[]>([]);
  const [isManagerOpen, setIsManagerOpen] = useState(false);

  // Drag and Drop Logic
  const handleDropProduct = (productId: string, targetCategory: string) => {
    const updated = props.products.map(p => p.id === productId ? { ...p, category: targetCategory } : p);
    storageService.saveProducts(updated);
  };

  const handleDropCategory = (draggedIdx: number, targetIdx: number) => {
    props.onMoveCategory(draggedIdx, targetIdx > draggedIdx ? 'down' : 'up');
  };

  const toggleProductExpand = (productId: string) => {
    setExpandedProducts(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  const filteredCategories = props.categories.filter(c => 
    c.toLowerCase().includes(props.searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-10">
      {!props.isOrganizing && (
        <div className="flex items-center justify-between px-4 animate-[fadeIn_0.3s]">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#EA1D2C]" /> CATEGORIAS DO MENU
            </h3>
            <p className="text-xs font-bold text-slate-400 mt-1">Organize a exibição do seu cardápio por seções.</p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={props.onStartOrganizing}
              className="bg-white dark:bg-surface-dark border-2 border-slate-200 dark:border-gray-800 text-slate-700 dark:text-white px-6 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-wider hover:border-[#EA1D2C] hover:text-[#EA1D2C] transition-all flex items-center gap-2 active:scale-95 shadow-sm"
            >
              <ArrowUpDown className="w-4 h-4" /> Reorganizar
            </button>
            <button 
              onClick={props.onAddCategory} 
              className="bg-[#EA1D2C] text-white px-6 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-wider hover:bg-red-700 transition-all flex items-center gap-2 active:scale-95 shadow-sm"
            >
              <Plus className="w-4 h-4 stroke-[3]" /> NOVA CATEGORIA
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {filteredCategories.map((category, idx) => (
          <CategorySection 
            key={category}
            category={category}
            idx={idx}
            totalCategories={props.categories.length}
            products={props.products.filter(p => p.category === category)}
            isOrganizing={props.isOrganizing}
            isCollapsed={collapsedCategories.includes(category)}
            onToggleCollapse={() => setCollapsedCategories(p => p.includes(category) ? p.filter(c => c !== category) : [...p, category])}
            onRename={props.onRenameCategory}
            onDeleteCategory={props.onDeleteCategory}
            onAddNew={props.onAddNewInCategory}
            onEditProduct={props.onEdit}
            onDeleteProduct={props.onDelete}
            onDropProduct={handleDropProduct}
            onDropCategory={handleDropCategory}
            onMoveCategory={props.onMoveCategory}
            expandedProductIds={expandedProducts}
            onToggleProductExpand={toggleProductExpand}
          />
        ))}
      </div>

      {isManagerOpen && (
        <CategoryManagerModal categories={props.categories} onClose={() => setIsManagerOpen(false)} onProductsUpdate={() => window.dispatchEvent(new Event('storage'))} />
      )}
    </div>
  );
};