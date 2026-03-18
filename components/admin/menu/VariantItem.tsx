import React, { useState, useMemo } from 'react';
import { Trash2, Edit2, Tag } from 'lucide-react';
import { ProductVariant } from '../../../types';
import { calculateProductFinancials, formatCurrency, maskCurrency, parseCurrencyToNumber } from '../../../shared/utils/mathEngine';
import { PricingFinancialCard } from './PricingFinancialCard';

interface VariantItemProps {
    variant: ProductVariant;
    onUpdate: (field: keyof ProductVariant, value: any) => void;
    onDelete: () => void;
}

const FieldLabel: React.FC<{ children: React.ReactNode, tooltip: string }> = ({ children, tooltip }) => (
    <div className="flex items-center gap-2 mb-1.5 ml-1">
        <label className="block text-[10px] font-bold text-slate-900 uppercase tracking-widest">{children}</label>
        <div className="group relative flex items-center justify-center">
            <div className="size-4 border border-slate-300 rounded-full flex items-center justify-center cursor-help bg-transparent transition-colors hover:bg-slate-100">
                <span className="text-slate-500 font-bold text-[10px] leading-none">?</span>
            </div>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-white border border-gray-100 text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[9999] text-center font-medium translate-y-2 group-hover:translate-y-0">
                {tooltip}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
            </div>
        </div>
    </div>
);

export const VariantItem: React.FC<VariantItemProps> = ({ variant, onUpdate, onDelete }) => {
    const [isExpanded, setIsExpanded] = useState(!variant.name);
    const [visibleFields, setVisibleFields] = useState({ 
        discount: !!variant.discount, 
        costs: !!variant.costPrice || !!variant.packagingFee || !!variant.laborCost || !!variant.cardFee,
        sku: !!variant.sku 
    });

    const financials = useMemo(() => calculateProductFinancials(
        variant.price || 0,
        variant.costPrice || 0,
        variant.packagingFee || 0,
        variant.laborCost || 0,
        variant.cardFee || 0,
        variant.discount || 0,
        variant.discountType || 'FIXED'
    ), [variant]);

    const renderCostInputs = () => (
        <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-4 animate-[fadeIn_0.2s]">
            <div>
                <FieldLabel tooltip="Custo de produção">Produto (R$)</FieldLabel>
                <input type="text" value={maskCurrency(variant.costPrice || 0)} onChange={e => onUpdate('costPrice', parseCurrencyToNumber(e.target.value))} placeholder="R$ 0,00" className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] outline-none" />
            </div>
            <div>
                <FieldLabel tooltip="Custo da embalagem">Embalagem (R$)</FieldLabel>
                <input type="text" value={maskCurrency(variant.packagingFee || 0)} onChange={e => onUpdate('packagingFee', parseCurrencyToNumber(e.target.value))} placeholder="R$ 0,00" className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] outline-none" />
            </div>
            <div><FieldLabel tooltip="Mão de obra %">Mão de Obra (%)</FieldLabel><input type="number" value={variant.laborCost} onChange={e => onUpdate('laborCost', parseFloat(e.target.value))} className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] outline-none" /></div>
            <div><FieldLabel tooltip="Taxa cartão %">Taxa Cartão (%)</FieldLabel><input type="number" value={variant.cardFee} onChange={e => onUpdate('cardFee', parseFloat(e.target.value))} className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] outline-none" /></div>
        </div>
    );

    if (!isExpanded) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 flex justify-between items-center hover:border-[#EA1D2C]/40 transition-all cursor-pointer" onClick={() => setIsExpanded(true)}>
                <div className="flex flex-col gap-1">
                    <span className="font-black text-slate-900 dark:text-white text-base">{variant.name || 'Variante sem nome'}</span>
                    <div className="relative inline-block w-fit">
                        <span className="font-black text-xl text-[#EA1D2C]">{formatCurrency(variant.price)}</span>
                        {variant.price === 0 && (
                             <span className="absolute -top-1 -right-8 bg-emerald-500 text-white text-[6px] px-1 py-0.5 rounded-full font-black uppercase border border-white">Grátis</span>
                        )}
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={(e) => { e.stopPropagation(); setIsExpanded(true); }} className="p-3 text-slate-400 hover:text-[#EA1D2C] bg-gray-50 rounded-xl"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-3 text-slate-400 hover:text-red-500 bg-gray-50 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-800/50 border-2 border-[#EA1D2C]/20 rounded-[32px] p-8 animate-[slideDown_0.2s]">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1"><PricingFinancialCard financials={financials} basePrice={variant.price || 0} laborRate={variant.laborCost || 0} cardRate={variant.cardFee || 0} /></div>
                <div className="lg:col-span-2 space-y-5">
                    <div><FieldLabel tooltip="Nome da opção.">Nome da Variante</FieldLabel><input value={variant.name} onChange={e => onUpdate('name', e.target.value)} className="w-full px-4 py-3 bg-white rounded-xl text-sm font-bold border border-[#9CA3AF] focus:border-[#EA1D2C] outline-none" /></div>
                    <div className="relative">
                        <FieldLabel tooltip="Preço desta opção.">Preço Venda</FieldLabel>
                        <input type="text" value={maskCurrency(variant.price || 0)} onChange={e => onUpdate('price', parseCurrencyToNumber(e.target.value))} placeholder="R$ 0,00" className="w-full px-4 py-3 bg-white border border-[#9CA3AF] focus:border-[#EA1D2C] rounded-xl font-black text-xl outline-none" />
                        {variant.price === 0 && (
                            <span className="absolute top-2 right-2 bg-emerald-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black uppercase border border-white">Grátis</span>
                        )}
                    </div>
                    
                    <div className="flex gap-3">
                        <button onClick={() => setVisibleFields((p:any) => ({...p, discount: !p.discount}))} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all flex items-center justify-center gap-2 ${visibleFields.discount ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white shadow-lg' : 'border-gray-200 bg-white text-slate-400'}`}>
                            <Tag className="w-3 h-3" /> DESCONTO
                        </button>
                        <button onClick={() => setVisibleFields((p:any) => ({...p, costs: !p.costs}))} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all ${visibleFields.costs ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white shadow-lg' : 'border-gray-200 bg-white text-slate-400'}`}>$ CUSTOS</button>
                        <button onClick={() => setVisibleFields((p:any) => ({...p, sku: !p.sku}))} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all ${visibleFields.sku ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white shadow-lg' : 'border-gray-200 bg-white text-slate-400'}`}># SKU</button>
                    </div>

                    {visibleFields.discount && (
                        <div className="relative animate-[slideDown_0.2s] p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm">
                            <FieldLabel tooltip="Desconto">Valor do Desconto</FieldLabel>
                            <div className="relative group">
                                <input 
                                    type="text" 
                                    value={variant.discountType === 'FIXED' ? maskCurrency(variant.discount || 0) : variant.discount} 
                                    onChange={e => onUpdate('discount', variant.discountType === 'FIXED' ? parseCurrencyToNumber(e.target.value) : parseFloat(e.target.value) || 0)} 
                                    className="w-full pl-4 pr-32 py-3 bg-gray-50 border border-[#9CA3AF] focus:border-[#EA1D2C] rounded-xl font-bold outline-none" 
                                    placeholder={variant.discountType === 'FIXED' ? "R$ 0,00" : "0"}
                                />
                                <div className="absolute right-0 top-0 bottom-0 flex items-center">
                                    <div className="w-px h-6 bg-[#9CA3AF] mx-2"></div>
                                    <div className="flex gap-1 pr-2">
                                        <button onClick={() => onUpdate('discountType', 'FIXED')} className={`size-8 rounded-lg text-[10px] font-black transition-all ${variant.discountType === 'FIXED' ? 'bg-[#EA1D2C] text-white shadow-sm' : 'text-slate-400 hover:bg-gray-200'}`}>R$</button>
                                        <button onClick={() => onUpdate('discountType', 'PERCENT')} className={`size-8 rounded-lg text-[10px] font-black transition-all ${variant.discountType === 'PERCENT' ? 'bg-[#EA1D2C] text-white shadow-sm' : 'text-slate-400 hover:bg-gray-200'}`}>%</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {visibleFields.costs && renderCostInputs()}
                    
                    {visibleFields.sku && (
                        <div className="animate-[slideDown_0.2s] p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm">
                            <FieldLabel tooltip="Código SKU desta variante">Código SKU</FieldLabel>
                            <input type="text" value={variant.sku || ''} onChange={e => onUpdate('sku', e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-[#9CA3AF] focus:border-[#EA1D2C] rounded-xl font-bold uppercase outline-none transition-all" />
                        </div>
                    )}

                    <button onClick={() => { if(!variant.name || (variant.price === 0 && !confirm('Salvar com valor zero?'))) return; setIsExpanded(false); }} className="w-full bg-[#EA1D2C] text-white font-black py-4 rounded-2xl active:scale-[0.98] transition-all uppercase text-xs shadow-lg shadow-red-500/20">Salvar Variante</button>
                </div>
            </div>
        </div>
    );
};