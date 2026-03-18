
import React, { useState } from 'react';
import { LayoutGrid, List, Layers, Plus } from 'lucide-react';
import { Product } from '../../../types';
import { CATEGORIES } from '../../../constants';
import { SkeletonCard } from '../../ui/skeletons/SkeletonCard';

interface PosProductGridProps {
    products: Product[];
    search: string;
    activeCategory: string;
    setActiveCategory: (cat: string) => void;
    onSelectProduct: (product: Product) => void;
    isLoading?: boolean;
}

export default function PosProductGrid({
    products, search, activeCategory, setActiveCategory, onSelectProduct, isLoading
}: PosProductGridProps) {
    const [layout, setLayout] = useState<'GRID' | 'LIST'>('LIST');

    const filteredProducts = products.filter(p => 
        (activeCategory === 'ALL' || p.category === activeCategory) &&
        (p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="px-4 sm:px-10 py-4 flex items-center justify-between border-b border-gray-50 dark:border-gray-800/50 shrink-0">
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                    <button onClick={() => setActiveCategory('ALL')} className={`px-4 sm:px-5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all ${activeCategory === 'ALL' ? 'bg-primary text-white scale-105' : 'bg-white dark:bg-surface-dark text-slate-400 border border-gray-100 dark:border-gray-800'}`}>TODOS</button>
                    {CATEGORIES.map(cat => (
                        <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 sm:px-5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-primary text-white scale-105' : 'bg-white dark:bg-surface-dark text-slate-400 border border-gray-100 dark:border-gray-800'}`}>{cat.toUpperCase()}</button>
                    ))}
                </div>
                <div className="hidden sm:flex bg-gray-50 dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 ml-4">
                    <button onClick={() => setLayout('GRID')} className={`p-2.5 rounded-xl transition-all ${layout === 'GRID' ? 'bg-white dark:bg-surface-dark text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid className="w-5 h-5" /></button>
                    <button onClick={() => setLayout('LIST')} className={`p-2.5 rounded-xl transition-all ${layout === 'LIST' ? 'bg-white dark:bg-surface-dark text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><List className="w-5 h-5" /></button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-10 no-scrollbar">
                {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                        {Array.from({length: 8}).map((_, i) => <SkeletonCard key={i} variant="PRODUCT" />)}
                    </div>
                ) : layout === 'GRID' ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                        {filteredProducts.map(product => (
                            <div key={product.id} onClick={() => onSelectProduct(product)} className="bg-white dark:bg-surface-dark p-3 sm:p-4 rounded-[24px] sm:rounded-[32px] shadow-sm hover:shadow-2xl hover:scale-[1.03] transition-all border border-gray-50 dark:border-gray-800 cursor-pointer flex flex-col group h-full">
                                <div className="relative aspect-[4/3] rounded-[18px] sm:rounded-[24px] overflow-hidden mb-3 sm:mb-4">
                                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 dark:bg-surface-dark/90 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[10px] sm:text-xs font-black text-primary shadow-sm">R$ {product.price.toFixed(2)}</div>
                                </div>
                                <div className="flex flex-col flex-1 px-1">
                                    <h3 className="font-black text-slate-900 dark:text-white leading-tight mb-1 line-clamp-1 text-sm sm:text-base">{product.name}</h3>
                                    <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium line-clamp-2 leading-relaxed">{product.description}</p>
                                    <div className="mt-auto pt-3 sm:pt-4 flex justify-end"><div className="size-8 sm:size-10 bg-gray-50 dark:bg-gray-800 rounded-xl sm:rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all"><Plus className="w-4 h-4 sm:w-5 sm:h-5" /></div></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-8 sm:gap-10 max-w-4xl mx-auto">
                        {CATEGORIES.map(cat => {
                            if (activeCategory !== 'ALL' && activeCategory !== cat) return null;
                            const catProducts = filteredProducts.filter(p => p.category === cat);
                            if (catProducts.length === 0) return null;
                            return (
                                <div key={cat} className="space-y-4 sm:space-y-6">
                                    <div className="flex items-center gap-3 px-2 border-b border-gray-100 dark:border-gray-800 pb-2"><Layers className="w-5 h-5 text-primary" /><h2 className="text-lg sm:text-xl font-black uppercase">{cat}</h2></div>
                                    <div className="flex flex-col gap-3 sm:gap-4">
                                        {catProducts.map(p => (
                                            <div key={p.id} onClick={() => onSelectProduct(p)} className="flex items-stretch justify-between gap-4 sm:gap-6 rounded-[20px] sm:rounded-[24px] bg-white dark:bg-surface-dark p-3 sm:p-4 shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all group cursor-pointer border dark:border-gray-800">
                                                <div className="flex flex-col justify-between flex-1 py-1">
                                                    <div><h3 className="text-slate-900 dark:text-white text-base sm:text-lg font-black group-hover:text-primary transition-colors line-clamp-1">{p.name}</h3><p className="text-slate-500 dark:text-gray-400 text-xs sm:text-sm font-medium line-clamp-2 mt-1">{p.description}</p></div>
                                                    <div className="flex items-center justify-between mt-2 sm:mt-4"><p className="text-lg sm:text-xl font-black font-display">R$ {p.price.toFixed(2)}</p><div className="hidden sm:flex items-center gap-2 text-primary font-black text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"><Plus className="w-4 h-4" /> Customizar</div></div>
                                                </div>
                                                <div className="relative w-24 h-24 sm:w-32 sm:h-32 bg-center bg-cover rounded-xl sm:rounded-2xl shadow-md group-hover:scale-105 transition-all shrink-0" style={{backgroundImage: `url('${p.imageUrl}')`}}></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
