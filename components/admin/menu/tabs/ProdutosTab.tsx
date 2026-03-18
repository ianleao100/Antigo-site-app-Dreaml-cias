
import React, { useMemo, useEffect, useState } from 'react';
import { Product } from '../../../../types';
import { Edit2, Trash2, Plus, Beef, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Filter, X } from 'lucide-react';
import { formatCurrency } from '../../../../shared/utils/mathEngine';
import { storageService } from '../../../../services/storageService';

interface ProdutosTabProps {
  products: Product[];
  searchTerm: string;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onAddNew: () => void;
}

const TYPE_OPTIONS = [
  { label: 'Preparado', value: 'PREPARED' },
  { label: 'Pizza', value: 'PIZZA' },
  { label: 'Pronta Entrega', value: 'READY' },
  { label: 'Combo', value: 'COMBO' },
  { label: 'Bebida', value: 'DRINK' },
  { label: 'Industrial', value: 'INDUSTRIAL' }
];

export const ProdutosTab: React.FC<ProdutosTabProps> = ({ products, searchTerm, onEdit, onDelete, onAddNew }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState<{ key: 'name' | 'price', direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });
  
  // States do Filtro
  const [activeTypeFilter, setActiveTypeFilter] = useState<string | null>(null);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

  useEffect(() => {
    const productsToFix = products.filter(p => !p.type);
    if (productsToFix.length > 0) {
      const fixedProducts = products.map(p => !p.type ? { ...p, type: 'PREPARED' as const } : p);
      storageService.saveProducts(fixedProducts);
    }
  }, [products]);

  const handleSort = (key: 'name' | 'price') => {
    setSortConfig(current => ({ 
        key, 
        direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' 
    }));
  };

  const filtered = useMemo(() => {
    let result = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = activeTypeFilter ? p.type === activeTypeFilter : true;
        return matchesSearch && matchesType;
    });
    
    result.sort((a, b) => {
        if (sortConfig.key === 'price') {
            return sortConfig.direction === 'asc' ? a.price - b.price : b.price - a.price;
        }
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        return sortConfig.direction === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    });
    return result;
  }, [products, searchTerm, sortConfig, activeTypeFilter]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filtered.slice(indexOfFirstItem, indexOfLastItem);

  useMemo(() => { setCurrentPage(1); }, [searchTerm, itemsPerPage, sortConfig, activeTypeFilter]);

  const getTranslatedType = (type?: string) => {
    const found = TYPE_OPTIONS.find(t => t.value === type);
    return found ? found.label : 'Preparado';
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s]">
      <div className="flex items-center justify-between px-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
            <Beef className="w-6 h-6 text-[#EA1D2C]" /> CATÁLOGO GERAL
          </h3>
          <p className="text-xs font-bold text-slate-400 mt-1">Gerencie seu inventário completo, precificação e disponibilidade.</p>
        </div>
        <button onClick={onAddNew} className="bg-white border border-[#EA1D2C] text-[#EA1D2C] px-6 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-wider hover:bg-red-50 transition-all flex items-center gap-2 active:scale-95 whitespace-nowrap shadow-sm">
          <Plus className="w-4 h-4 stroke-[3]" /> NOVO PRODUTO
        </button>
      </div>

      <div className="bg-white dark:bg-surface-dark rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden mx-2 flex flex-col min-h-[500px]">
        <div className="overflow-visible">
          <table className="w-full text-left border-collapse table-fixed">
            <thead className="bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-5 w-[52%] cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group select-none" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-2">
                        <span>PRODUTO</span>
                        <div className="flex items-center gap-1">
                            <div className="flex flex-col justify-center -space-y-1">
                                <ChevronUp size={10} className={`stroke-[3px] ${sortConfig.key === 'name' && sortConfig.direction === 'asc' ? 'text-[#EA1D2C]' : 'text-slate-300'}`} />
                                <ChevronDown size={10} className={`stroke-[3px] ${sortConfig.key === 'name' && sortConfig.direction === 'desc' ? 'text-[#EA1D2C]' : 'text-slate-300'}`} />
                            </div>
                            {sortConfig.key === 'name' && <span className={`text-[9px] font-black text-[#EA1D2C]`}>{sortConfig.direction === 'asc' ? 'A-Z' : 'Z-A'}</span>}
                        </div>
                    </div>
                </th>
                <th className="px-4 py-5 w-[12%] text-center relative group">
                    <button onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)} className="flex items-center justify-center gap-2 w-full hover:text-[#EA1D2C] transition-colors">
                        <span>TIPO</span>
                        <Filter className={`w-3 h-3 ${activeTypeFilter ? 'text-[#EA1D2C] fill-[#EA1D2C]' : 'text-slate-400'}`} />
                    </button>
                    {isFilterMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsFilterMenuOpen(false)}></div>
                            <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-surface-dark rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden animate-[slideDown_0.2s] flex flex-col">
                                <button onClick={() => { setActiveTypeFilter(null); setIsFilterMenuOpen(false); }} className={`px-4 py-3 text-left text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center ${!activeTypeFilter ? 'text-[#EA1D2C]' : 'text-slate-500'}`}>Todos {activeTypeFilter && <X className="w-3 h-3" />}</button>
                                {TYPE_OPTIONS.map(opt => (
                                    <button key={opt.value} onClick={() => { setActiveTypeFilter(opt.value); setIsFilterMenuOpen(false); }} className={`px-4 py-3 text-left text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${activeTypeFilter === opt.value ? 'text-[#EA1D2C] bg-red-50/50' : 'text-slate-600 dark:text-slate-300'}`}>{opt.label}</button>
                                ))}
                            </div>
                        </>
                    )}
                </th>
                <th className="px-4 py-5 w-[12%] text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group select-none" onClick={() => handleSort('price')}>
                    <div className="flex items-center justify-center gap-2">
                        <span>PREÇO</span>
                        <div className="flex flex-col justify-center -space-y-1">
                            <ChevronUp size={10} className={`stroke-[3px] ${sortConfig.key === 'price' && sortConfig.direction === 'asc' ? 'text-[#EA1D2C]' : 'text-slate-300'}`} />
                            <ChevronDown size={10} className={`stroke-[3px] ${sortConfig.key === 'price' && sortConfig.direction === 'desc' ? 'text-[#EA1D2C]' : 'text-slate-300'}`} />
                        </div>
                    </div>
                </th>
                <th className="px-4 py-5 w-[12%] text-center">DISPONIBILIDADE</th>
                <th className="px-6 py-5 w-[12%] text-center">AÇÕES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {currentProducts.map(product => (
                  <tr key={product.id} className={`hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group ${!product.available ? 'opacity-60' : ''}`}>
                    <td className="px-6 py-5 min-w-0"><div className="flex items-center gap-4"><img src={product.imageUrl || 'https://via.placeholder.com/150'} className={`size-12 rounded-xl object-cover border border-gray-100 ${!product.available ? 'grayscale' : ''}`} alt="" /><span className="font-black text-sm text-slate-700 dark:text-white truncate">{product.name}</span></div></td>
                    <td className="px-4 py-4 text-center"><span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-900/20 text-[#EA2831] text-[9px] font-black uppercase border border-red-100 dark:border-red-900/30">{getTranslatedType(product.type)}</span></td>
                    <td className="px-4 py-4 text-center font-black text-slate-900 dark:text-white font-display">{formatCurrency(product.price)}</td>
                    <td className="px-4 py-4 text-center"><div className="flex justify-center"><button onClick={() => storageService.toggleProductAvailability(product.id)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${product.available ? 'bg-green-500' : 'bg-gray-300'}`}><span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${product.available ? 'translate-x-6' : 'translate-x-1'}`} /></button></div></td>
                    <td className="px-6 py-4 text-center"><div className="flex justify-center gap-2"><button onClick={() => onEdit(product)} className="size-9 flex items-center justify-center bg-red-50 dark:bg-red-900/10 rounded-xl text-[#EA1D2C] hover:bg-[#EA1D2C] hover:text-white transition-all"><Edit2 className="w-4 h-4" /></button><button onClick={() => onDelete(product)} className="size-9 flex items-center justify-center bg-red-50 dark:bg-red-900/10 rounded-xl text-[#EA1D2C] hover:bg-[#EA1D2C] hover:text-white transition-all"><Trash2 className="w-4 h-4" /></button></div></td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 mt-auto">
          <div className="flex items-center gap-3"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Exibir:</span><div className="flex items-center gap-1 bg-white dark:bg-surface-dark p-1 rounded-lg border border-gray-200 dark:border-gray-700">{[10, 25, 50].map(val => <button key={val} onClick={() => setItemsPerPage(val)} className={`px-2.5 py-1 rounded-md text-[10px] font-black transition-colors ${itemsPerPage === val ? 'bg-[#EA2831] text-white' : 'text-slate-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>{val}</button>)}</div></div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mostrando {Math.min(indexOfFirstItem + 1, filtered.length)} - {Math.min(indexOfLastItem, filtered.length)} de {filtered.length} produtos</div>
          <div className="flex items-center gap-2"><button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-slate-500 hover:bg-white hover:text-[#EA2831] disabled:opacity-50 disabled:cursor-not-allowed transition-all"><ChevronLeft className="w-4 h-4" /></button><button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0} className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-slate-500 hover:bg-white hover:text-[#EA2831] disabled:opacity-50 disabled:cursor-not-allowed transition-all"><ChevronRight className="w-4 h-4" /></button></div>
        </div>
      </div>
    </div>
  );
};
