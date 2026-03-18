import React from 'react';
import { Product, ProductVariant } from '../../../../types';
import { ProductPricingSection } from '../ProductPricingSection';

interface Step2PricingProps {
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
    pricingMode: 'SIMPLE' | 'VARIANTS';
    setPricingMode: (mode: 'SIMPLE' | 'VARIANTS') => void;
    variants: ProductVariant[];
    setVariants: (variants: ProductVariant[]) => void;
    visibleFields: any;
    setVisibleFields: any;
}

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="group relative flex items-center justify-center ml-1.5 cursor-help">
        <div className="size-4 border border-slate-300 rounded-full flex items-center justify-center bg-transparent transition-colors hover:bg-slate-100 group-hover:border-[#EA1D2C]">
            <span className="text-slate-500 font-bold text-[10px] leading-none group-hover:text-[#EA1D2C]">?</span>
        </div>
        {/* Tooltip posicionado abaixo (top-full) para evitar corte superior */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 p-3 bg-white border border-gray-100 text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[99999] text-center font-medium -translate-y-2 group-hover:translate-y-0">
            {text}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white"></div>
        </div>
    </div>
);

export const Step2Pricing: React.FC<Step2PricingProps> = (props) => {
    
    const handleSwitchToVariants = () => {
        props.setPricingMode('VARIANTS');
        // Automação: Se não houver variantes, cria uma vazia para abrir o form
        if (props.variants.length === 0) {
            props.setVariants([{
                id: Date.now().toString(),
                name: '',
                price: 0,
                costPrice: 0,
                packagingFee: 0,
                laborCost: 0,
                cardFee: 0,
                discount: 0,
                discountType: 'FIXED',
                sku: ''
            }]);
        }
    };

    return (
        <div className="bg-white dark:bg-surface-dark p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-gray-800 animate-[fadeIn_0.3s]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
                <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-1">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            Precificação
                        </h3>
                        <InfoTooltip text="Neste passo, defina os valores de venda, custos de produção e gerencie sua margem de lucro." />
                    </div>
                    <p className="text-xs font-bold text-slate-500 mt-1">Defina preços, custos e margem de lucro.</p>
                </div>

                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl shrink-0 self-start md:self-center">
                    <button 
                        onClick={() => props.setPricingMode('SIMPLE')} 
                        className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${props.pricingMode === 'SIMPLE' ? 'bg-white dark:bg-surface-dark shadow-sm text-[#EA1D2C]' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                    >
                        Preço Simples
                    </button>
                    <button 
                        onClick={handleSwitchToVariants} 
                        className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${props.pricingMode === 'VARIANTS' ? 'bg-white dark:bg-surface-dark shadow-sm text-[#EA1D2C]' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                    >
                        Com Variantes
                    </button>
                </div>
            </div>

            <ProductPricingSection 
                pricingMode={props.pricingMode} 
                setPricingMode={props.setPricingMode} 
                formData={props.formData} 
                onChange={props.onChange} 
                variants={props.variants} 
                setVariants={props.setVariants} 
                visibleFields={props.visibleFields} 
                setVisibleFields={props.setVisibleFields} 
            />
        </div>
    );
};