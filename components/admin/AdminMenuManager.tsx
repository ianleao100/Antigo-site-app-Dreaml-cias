import React, { useState, useEffect, useCallback } from 'react';
import { Product } from '../../types';
import { Search } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { ProductWizardModal } from './menu/ProductWizardModal';
import { MenuTabs, MenuTabType } from './menu/MenuTabs';
import { CardapioTab } from './menu/tabs/CardapioTab';
import { ProdutosTab } from './menu/tabs/ProdutosTab';
import { ComplementosTab } from './menu/tabs/ComplementosTab';
import { ReorderModal } from './menu/ReorderModal';

export const AdminMenuManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MenuTabType>('CARDAPIO');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const loadData = useCallback(() => {
    setProducts(storageService.getProducts() || []);
    setCategories(storageService.getCategories() || []);
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, [loadData]);

  const handleRenameCategory = (oldName: string, nextName: string) => {
    if (!nextName.trim() || oldName === nextName) return;
    storageService.updateCategory(oldName, nextName);
    loadData();
  };

  return (
    <div className="w-[90%] mx-auto animate-[fadeIn_0.3s_ease-out] pb-32">
      {/* Header com Grid de 3 colunas para centralização perfeita das abas */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-6 pt-0 pb-6 border-b-2 border-gray-200 dark:border-gray-800 transition-all">
        
        {/* Coluna Esquerda: Título */}
        <div className="flex flex-col gap-1 lg:justify-self-start">
             <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight shrink-0">Cardápio</h1>
        </div>
        
        {/* Coluna Central: Abas (Centralizadas na página) */}
        <div className="flex justify-center w-full lg:w-auto">
            <MenuTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Coluna Direita: Busca */}
        <div className="flex items-center gap-4 lg:justify-self-end w-full lg:w-auto">
          <div className="relative group w-full md:w-[280px] bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-1 shrink-0 border border-slate-300 dark:border-slate-600 focus-within:border-[#EA1D2C] transition-all">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-[#EA1D2C] transition-colors" />
            <input 
              type="text" 
              placeholder="Buscar no cardápio..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full pl-11 pr-4 py-2.5 bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="pt-6">
        {activeTab === 'CARDAPIO' && (
          <CardapioTab 
            categories={categories} products={products} searchTerm={searchTerm} 
            isOrganizing={false}
            onRenameCategory={handleRenameCategory}
            onDeleteCategory={(cat) => { storageService.deleteCategory(cat); loadData(); }}
            onAddNewInCategory={(cat) => { setEditingProduct({ category: cat }); setIsProductModalOpen(true); }} 
            onEdit={(p) => { setEditingProduct(p); setIsProductModalOpen(true); }} 
            onDelete={setProductToDelete} 
            onMoveCategory={() => {}}
            onAddCategory={() => storageService.addCategory(`Nova Categoria ${categories.length + 1}`)}
            onStartOrganizing={() => setIsReorderModalOpen(true)}
          />
        )}
        {activeTab === 'PRODUTOS' && <ProdutosTab products={products} searchTerm={searchTerm} onEdit={(p) => { setEditingProduct(p); setIsProductModalOpen(true); }} onDelete={setProductToDelete} onAddNew={() => { setEditingProduct({}); setIsProductModalOpen(true); }} />}
        {activeTab === 'COMPLEMENTOS' && <ComplementosTab searchTerm={searchTerm} />}
      </div>

      {isReorderModalOpen && <ReorderModal onClose={() => setIsReorderModalOpen(false)} />}
      
      {isProductModalOpen && editingProduct && <ProductWizardModal product={editingProduct} onClose={() => setIsProductModalOpen(false)} onSave={(p) => { storageService.saveProducts(products.some(x => x.id === p.id) ? products.map(x => x.id === p.id ? p : x) : [p, ...products]); setIsProductModalOpen(false); setEditingProduct(null); loadData(); }} />}
      
      {productToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"><div className="bg-white dark:bg-surface-dark rounded-[32px] p-8 max-w-md w-full shadow-2xl text-center border-4 border-red-50"><h3 className="text-2xl font-black text-slate-900 mb-2">Excluir Item?</h3><p className="text-sm font-medium text-slate-500 mb-8">Deseja remover <b>"{productToDelete.name}"</b>?</p><div className="flex gap-3"><button onClick={() => setProductToDelete(null)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-sm uppercase">Cancelar</button><button onClick={() => { storageService.deleteProduct(productToDelete.id); setProductToDelete(null); loadData(); }} className="flex-1 py-4 bg-[#EA1D2C] text-white rounded-2xl font-black text-sm uppercase shadow-lg">Sim, Excluir</button></div></div></div>
      )}
    </div>
  );
};