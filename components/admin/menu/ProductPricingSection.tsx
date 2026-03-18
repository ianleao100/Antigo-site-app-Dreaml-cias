import React, { useMemo } from 'react';
import { Tag, Plus } from 'lucide-react';
import { Product, ProductVariant } from '../../../types';
import { calculateProductFinancials, formatCurrency, maskCurrency, parseCurrencyToNumber } from '../../../shared/utils/mathEngine';
import { PricingFinancialCard } from './PricingFinancialCard';
import { VariantItem } from './VariantItem';

interface ProductPricingSectionProps {
    pricingMode: 'SIMPLE' | 'VARIANTS';
    setPricingMode: (mode: 'SIMPLE' | 'VARIANTS') => void;
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
    variants: ProductVariant[];
    setVariants: (variants: ProductVariant[]) => void;
    visibleFields: any;
    setVisibleFields: React.Dispatch<React.SetStateAction<any>>;
}

const FieldLabel: React.FC<{ children: React.ReactNode, tooltip: string }> = ({ children, tooltip }) => (
    <div className="flex items-center gap-2 mb-1.5 ml-1">
        <label className="block text-[10px] font-bold text-slate-900 uppercase tracking-widest">{children}</label>
        <div className="group relative flex items-center justify-center">
            <div className="size-4 border border-slate-300 rounded-full flex items-center justify-center cursor-help bg-transparent transition-colors hover:bg-slate-100">
                <span className="text-slate-500 font-bold text-[10px] leading-none">?</span>
            </div>
            {/* Tooltip Max Z-Index */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-white border border-gray-100 text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[99999] text-center font-medium translate-y-2 group-hover:translate-y-0">
                {tooltip}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
            </div>
        </div>
    </div>
);

export const ProductPricingSection: React.FC<ProductPricingSectionProps> = ({
    pricingMode, setPricingMode, formData, onChange, variants, setVariants, visibleFields, setVisibleFields
}) => {
    const financials = useMemo(() => calculateProductFinancials(
        formData.price || 0,
        formData.costPrice || 0,
        formData.packagingFee || 0,
        formData.laborCost || 0,
        formData.cardFee || 0,
        formData.discount || 0,
        formData.discountType || 'FIXED'
    ), [formData]);

    const addVariant = () => {
        setVariants([...variants, { id: Date.now().toString(), name: '', price: 0, costPrice: 0, packagingFee: 0, laborCost: 0, cardFee: 0, discount: 0, discountType: 'FIXED', sku: '' }]);
    };

    const updateVariant = (id: string, field: keyof ProductVariant, value: any) => {
        setVariants.map(v => v.id === id ? { ...v, [field]: value } : v);
    };

    const renderCostInputs = (data: any, updater: (field: string, val: any) => void) => (
        <div className="p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm grid grid-cols-2 gap-4 animate-[fadeIn_0.2s]">
            <div className="col-span-2 border-b border-gray-100 dark:border-gray-700 pb-2 mb-1">
                <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Detalhamento de Custos</h4>
            </div>
            <div>
                <FieldLabel tooltip="Custo de produção">Produto (R$)</FieldLabel>
                <input type="text" value={maskCurrency(data.costPrice || 0)} onChange={e => updater('costPrice', parseCurrencyToNumber(e.target.value))} placeholder="R$ 0,00" className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] focus:ring-1 focus:ring-[#EA1D2C] outline-none transition-all" />
            </div>
            <div>
                <FieldLabel tooltip="Custo da embalagem">Embalagem (R$)</FieldLabel>
                <input type="text" value={maskCurrency(data.packagingFee || 0)} onChange={e => updater('packagingFee', parseCurrencyToNumber(e.target.value))} placeholder="R$ 0,00" className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] focus:ring-1 focus:ring-[#EA1D2C] outline-none transition-all" />
            </div>
            <div><FieldLabel tooltip="Mão de obra %">Mão de Obra (%)</FieldLabel><input type="number" value={data.laborCost} onChange={e => updater('laborCost', parseFloat(e.target.value))} className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] outline-none transition-all" /></div>
            <div><FieldLabel tooltip="Taxa cartão %">Taxa Cartão (%)</FieldLabel><input type="number" value={data.cardFee} onChange={e => updater('cardFee', parseFloat(e.target.value))} className="w-full px-3 py-2 bg-gray-50 border border-[#9CA3AF] rounded-lg text-sm font-bold focus:border-[#EA1D2C] outline-none transition-all" /></div>
        </div>
    );

    return (
        <div className="space-y-6">
            {pricingMode === 'SIMPLE' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1"><PricingFinancialCard financials={financials} basePrice={formData.price || 0} laborRate={formData.laborCost || 0} cardRate={formData.cardFee || 0} /></div>
                    <div className="lg:col-span-2 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-5">
                        <div className="relative">
                            <FieldLabel tooltip="Preço de venda final.">Preço Venda</FieldLabel>
                            <input 
                                type="text" 
                                value={maskCurrency(formData.price || 0)} 
                                onChange={e => onChange('price', parseCurrencyToNumber(e.target.value))} 
                                placeholder="R$ 0,00"
                                className="w-full px-5 py-4 bg-white dark:bg-gray-900 border border-[#9CA3AF] focus:border-[#EA1D2C] rounded-2xl font-black text-2xl text-slate-900 dark:text-white outline-none shadow-sm transition-all placeholder:text-slate-300" 
                            />
                            {formData.price === 0 && (
                                <span className="absolute top-2 right-2 bg-emerald-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black uppercase border border-white">Grátis</span>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setVisibleFields((p: any) => ({...p, discount: !p.discount}))} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all flex items-center justify-center gap-2 ${visibleFields.discount ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white shadow-lg' : 'border-gray-200 text-slate-400 bg-white'}`}>
                                <Tag className="w-3 h-3" /> DESCONTO
                            </button>
                            <button onClick={() => setVisibleFields((p: any) => ({...p, costs: !p.costs}))} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all ${visibleFields.costs ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white shadow-lg' : 'border-gray-200 text-slate-400 bg-white'}`}>$ CUSTOS</button>
                            <button onClick={() => setVisibleFields((p: any) => ({...p, sku: !p.sku}))} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all ${visibleFields.sku ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white shadow-lg' : 'border-gray-200 text-slate-400 bg-white'}`}># SKU</button>
                        </div>
                        {visibleFields.discount && (
                            <div className="relative animate-[slideDown_0.2s] p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm">
                                <FieldLabel tooltip="Valor a descontar.">Valor do Desconto</FieldLabel>
                                <div className="relative group">
                                    <input 
                                        type="text" 
                                        value={formData.discountType === 'FIXED' ? maskCurrency(formData.discount || 0) : formData.discount} 
                                        onChange={e => onChange('discount', formData.discountType === 'FIXED' ? parseCurrencyToNumber(e.target.value) : parseFloat(e.target.value) || 0)} 
                                        className="w-full pl-4 pr-32 py-3 bg-gray-50 border border-[#9CA3AF] focus:border-[#EA1D2C] rounded-xl font-bold text-slate-900 outline-none transition-all" 
                                        placeholder={formData.discountType === 'FIXED' ? "R$ 0,00" : "0"}
                                    />
                                    <div className="absolute right-0 top-0 bottom-0 flex items-center">
                                        <div className="w-px h-6 bg-[#9CA3AF] mx-2"></div>
                                        <div className="flex gap-1 pr-2">
                                            <button 
                                                onClick={() => onChange('discountType', 'FIXED')} 
                                                className={`size-8 rounded-lg text-[10px] font-black transition-all ${formData.discountType === 'FIXED' ? 'bg-[#EA1D2C] text-white shadow-sm' : 'text-slate-400 hover:bg-gray-200'}`}
                                            >
                                                R$
                                            </button>
                                            <button 
                                                onClick={() => onChange('discountType', 'PERCENT')} 
                                                className={`size-8 rounded-lg text-[10px] font-black transition-all ${formData.discountType === 'PERCENT' ? 'bg-[#EA1D2C] text-white shadow-sm' : 'text-slate-400 hover:bg-gray-200'}`}
                                            >
                                                %
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        {visibleFields.costs && renderCostInputs(formData, onChange)}
                        {visibleFields.sku && (
                            <div className="animate-[slideDown_0.2s] p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm">
                                <FieldLabel tooltip="Código SKU">Código SKU</FieldLabel>
                                <input type="text" value={formData.sku || ''} onChange={e => onChange('sku', e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-[#9CA3AF] focus:border-[#EA1D2C] rounded-xl font-bold uppercase outline-none transition-all" />
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {variants.map((v) => (<VariantItem key={v.id} variant={v} onUpdate={(f, val) => setVariants(variants.map(vt => vt.id === v.id ? { ...vt, [f]: val } : vt))} onDelete={() => setVariants(variants.filter(vt => vt.id !== v.id))} />))}
                    <button onClick={addVariant} className="w-full py-5 border-2 border-dashed border-gray-200 hover:border-[#EA1D2C] rounded-[24px] font-black text-sm text-slate-400 hover:text-[#EA1D2C] hover:bg-red-50 transition-all flex items-center justify-center gap-2 uppercase tracking-widest"><Plus className="w-5 h-5 stroke-[3]" /> Adicionar Variante</button>
                </div>
            )}
        </div>
    );
};