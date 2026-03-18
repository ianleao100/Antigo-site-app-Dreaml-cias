
import React, { useState, useEffect, useMemo } from 'react';
import { Product, CartItem, ProductVariant, ProductExtraGroup } from '../../types';
import { formatCurrency, roundFinance } from '../../shared/utils/mathEngine';
import { X, Minus, Plus, Check, Info } from 'lucide-react';
import { SmartCrossSell } from './product/SmartCrossSell';

interface ProductDetailModalProps {
    product: Product | null;
    onClose: () => void;
    onAddToCart: (item: CartItem) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onAddToCart }) => {
    const [modalQuantity, setModalQuantity] = useState<number>(1);
    const [groupSelections, setGroupSelections] = useState<Record<string, string[]>>({});
    const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

    useEffect(() => {
        if (product) {
            setModalQuantity(product.measureUnit === 'KG' ? 0.5 : 1);
            setGroupSelections({});
            setSelectedVariantId(product.variants?.length ? product.variants[0].id : null);
        }
    }, [product]);

    const crossSellGroup = useMemo(() => product?.extraGroups?.find(g => g.type === 'CROSS_SELL'), [product]);
    const otherGroups = useMemo(() => product?.extraGroups?.filter(g => g.type !== 'CROSS_SELL') || [], [product]);

    const calculateExtrasTotal = (groups: ProductExtraGroup[]) => {
        return groups.reduce((acc, group) => {
            const selectedIds = groupSelections[group.id] || [];
            if (selectedIds.length === 0) return acc;

            const selectedItems = group.items.filter(i => selectedIds.includes(i.id));
            
            if (group.maxFreeItems && group.maxFreeItems > 0) {
                const sortedByPrice = [...selectedItems].sort((a, b) => b.price - a.price);
                const paidItems = sortedByPrice.slice(group.maxFreeItems);
                return acc + paidItems.reduce((s, i) => s + i.price, 0);
            }

            return acc + selectedItems.reduce((s, i) => s + i.price, 0);
        }, 0);
    };

    const toggleSelection = (groupId: string, itemId: string, max = 1, isSoldOut = false) => {
        if (isSoldOut) return;
        setGroupSelections(prev => {
            const current = prev[groupId] || [];
            if (current.includes(itemId)) return { ...prev, [groupId]: current.filter(id => id !== itemId) };
            if (max === 1) return { ...prev, [groupId]: [itemId] };
            if (current.length < max) return { ...prev, [groupId]: [...current, itemId] };
            return prev;
        });
    };

    const handleAddToCart = () => {
        if (!product) return;
        const variant = product.variants?.find(v => v.id === selectedVariantId);
        const base = variant?.price || product.price;
        const extrasTotal = calculateExtrasTotal(product.extraGroups || []);
        
        onAddToCart({ 
            ...product, price: base + extrasTotal, quantity: roundFinance(modalQuantity), 
            selectedVariant: variant, 
            groupSelections: { ...groupSelections }
        });
    };

    if (!product) return null;
    const variant = product.variants?.find(v => v.id === selectedVariantId);
    const base = variant?.price || product.price;
    const extrasTotal = calculateExtrasTotal(product.extraGroups || []);
    const total = (base + extrasTotal) * modalQuantity;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-5xl h-full sm:h-auto sm:max-h-[90vh] bg-white dark:bg-surface-dark rounded-[2.5rem] shadow-2xl flex flex-col lg:flex-row overflow-hidden animate-[slideUp_0.3s]">
                <button onClick={onClose} className="absolute top-6 right-6 z-50 p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white sm:text-slate-400 transition-all"><X /></button>
                <div className="w-full lg:w-1/2 h-64 lg:h-auto shrink-0 relative"><img src={product.imageUrl} className="w-full h-full object-cover" alt="" /><div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent lg:hidden" /></div>
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
                        <div className="mb-6"><h2 className="text-3xl font-black text-slate-900 dark:text-white leading-tight mb-2">{product.name}</h2><p className="text-sm font-medium text-slate-500 leading-relaxed">{product.description}</p></div>
                        {product.isAnchor && crossSellGroup && <SmartCrossSell productName={product.name} customText={product.crossSellText} crossSellGroup={crossSellGroup} selectedItems={groupSelections[crossSellGroup.id] || []} onToggle={(id) => {
                            const item = crossSellGroup.items.find(i => i.id === id);
                            const isOut = item?.stockControlEnabled && (item.currentStock || 0) <= 0;
                            toggleSelection(crossSellGroup.id, id, crossSellGroup.max || 99, isOut);
                        }} />}
                        <div className="space-y-8">
                            {product.variants?.length ? (<div><h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Escolha a Opção</h4><div className="grid grid-cols-1 gap-3">{product.variants.map(v => (<button key={v.id} onClick={() => setSelectedVariantId(v.id)} className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${selectedVariantId === v.id ? 'border-[#EA1D2C] bg-red-50/50' : 'border-gray-100 hover:border-gray-200'}`}><span className="font-bold text-sm">{v.name}</span><span className="font-black text-sm">{formatCurrency(v.price)}</span></button>))}</div></div>) : null}
                            {otherGroups.map(g => {
                                const hasImages = g.items.some(i => !!i.imageUrl);
                                
                                return (
                                <div key={g.id}>
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="flex flex-col">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{g.title} {g.required && <span className="text-red-500">*</span>}</h4>
                                            {g.maxFreeItems ? <span className="text-[9px] font-bold text-emerald-600">{g.maxFreeItems} primeiros itens são grátis</span> : null}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {g.min ? <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded">MÍN: {g.min}</span> : null}
                                            <span className="text-[9px] font-bold bg-slate-100 dark:bg-gray-800 px-2 py-1 rounded text-slate-500">MÁX: {g.max || 1}</span>
                                        </div>
                                    </div>
                                    
                                    <div className={`grid gap-3 ${hasImages ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}>
                                        {g.items.map((item) => {
                                            const isSoldOut = item.stockControlEnabled && (item.currentStock || 0) <= 0;
                                            const selectedIds = groupSelections[g.id] || [];
                                            const active = selectedIds.includes(item.id);
                                            
                                            // Lógica visual de preço
                                            let displayPrice = item.price;
                                            if (g.maxFreeItems && g.maxFreeItems > 0) {
                                                const sortedItems = g.items.filter(i => selectedIds.includes(i.id)).sort((a, b) => b.price - a.price);
                                                const freeIds = sortedItems.slice(0, g.maxFreeItems).map(i => i.id);
                                                if (freeIds.includes(item.id)) displayPrice = 0;
                                                else if (!active) {
                                                    if (selectedIds.length >= g.maxFreeItems) displayPrice = item.price;
                                                    else displayPrice = 0;
                                                }
                                            }

                                            return (
                                                <div 
                                                    key={item.id} 
                                                    onClick={() => toggleSelection(g.id, item.id, g.max, isSoldOut)} 
                                                    className={`
                                                        relative flex rounded-2xl border-2 transition-all cursor-pointer overflow-hidden
                                                        ${hasImages ? 'flex-col aspect-[3/4] border-transparent' : 'flex-row items-center justify-between p-4'}
                                                        ${isSoldOut ? 'opacity-50 grayscale cursor-not-allowed bg-gray-50' : 
                                                            (active 
                                                                ? (hasImages ? 'ring-2 ring-[#EA1D2C] ring-offset-2' : 'border-[#EA1D2C] bg-red-50/50 shadow-md scale-[1.01]') 
                                                                : 'border-gray-100 hover:border-gray-200'
                                                            )
                                                        }
                                                    `}
                                                >
                                                    {hasImages && item.imageUrl && (
                                                        <>
                                                            <img src={item.imageUrl} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
                                                            <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent ${active ? 'opacity-90' : 'opacity-60'}`} />
                                                            {active && <div className="absolute top-2 right-2 bg-[#EA1D2C] text-white p-1 rounded-full shadow-sm"><Check className="w-3 h-3 stroke-[3]" /></div>}
                                                        </>
                                                    )}

                                                    {hasImages ? (
                                                        <div className="relative z-10 mt-auto p-3 text-white">
                                                            <span className="font-bold text-sm leading-tight block mb-1 text-shadow-sm">{item.name}</span>
                                                            <span className={`text-xs font-black ${displayPrice === 0 ? 'text-[#2E7D32] bg-white px-2 py-0.5 rounded-full uppercase' : 'text-white/80'}`}>
                                                                {displayPrice > 0 ? `+ ${formatCurrency(displayPrice)}` : 'Grátis'}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="flex items-center gap-3">
                                                                <div className={`size-5 rounded flex items-center justify-center border-2 transition-all ${isSoldOut ? 'border-gray-200' : (active ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white' : 'border-gray-300')}`}>
                                                                    {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                                                </div>
                                                                <span className={`font-bold text-sm ${isSoldOut ? 'text-slate-400 line-through' : ''}`}>{item.name}</span>
                                                                {isSoldOut && <span className="text-[9px] font-black uppercase text-red-500 flex items-center gap-1"><Info className="size-2.5" /> Esgotado</span>}
                                                            </div>
                                                            <span className={`text-xs font-black ${displayPrice === 0 ? 'text-[#2E7D32] uppercase' : 'text-slate-500'}`}>
                                                                {displayPrice > 0 ? `+ ${formatCurrency(displayPrice)}` : 'Grátis'}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )})}
                        </div>
                    </div>
                    <div className="p-8 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark shrink-0 flex items-center gap-6">
                        <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700">
                            <button onClick={() => setModalQuantity(q => Math.max(product.measureUnit === 'KG' ? 0.1 : 1, q - (product.measureUnit === 'KG' ? 0.1 : 1)))} className="size-10 bg-white dark:bg-surface-dark rounded-xl flex items-center justify-center text-slate-400 hover:text-[#EA1D2C] shadow-sm"><Minus /></button>
                            <span className="text-xl font-black w-10 text-center">{modalQuantity.toFixed(product.measureUnit === 'KG' ? 1 : 0)}</span>
                            <button onClick={() => setModalQuantity(q => q + (product.measureUnit === 'KG' ? 0.1 : 1))} className="size-10 bg-white dark:bg-surface-dark rounded-xl flex items-center justify-center text-[#EA1D2C] shadow-sm"><Plus /></button>
                        </div>
                        <button 
                            onClick={handleAddToCart} 
                            disabled={otherGroups.some(g => g.required && (groupSelections[g.id]?.length || 0) < (g.min || 1))}
                            className="flex-1 bg-[#EA1D2C] text-white font-black h-16 rounded-[1.5rem] shadow-xl shadow-red-500/20 flex items-center justify-between px-8 hover:bg-[#D41F28] transition-all active:scale-[0.98] disabled:grayscale disabled:opacity-50"
                        >
                            <span className="uppercase tracking-widest text-xs">Adicionar ao Pedido</span>
                            <span className="bg-white/20 px-4 py-1.5 rounded-xl font-display text-lg">{formatCurrency(total)}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
