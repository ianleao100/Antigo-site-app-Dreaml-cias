import React, { useState, useEffect, useMemo } from 'react';
import { Save, X, ChevronRight, ChevronLeft, CheckCircle, Play, AlertTriangle } from 'lucide-react';
import { Product, ProductVariant } from '../../../types';
import { BaseModal } from '../../ui/BaseModal';
import { storageService } from '../../../services/storageService';
import { Step0TypeSelection } from './wizard-steps/Step0TypeSelection';
import { Step1BasicData } from './wizard-steps/Step1BasicData';
import { Step2Pricing } from './wizard-steps/Step2Pricing';
import { Step2Logistics } from './wizard-steps/Step2Logistics';
import { Step3CategoryComplements } from './wizard-steps/Step3CategoryComplements';

interface ProductWizardModalProps {
    product: Partial<Product>;
    onClose: () => void;
    onSave: (product: Product) => void;
}

export const ProductWizardModal: React.FC<ProductWizardModalProps> = ({ product, onClose, onSave }) => {
    // Detecta se é edição baseado na presença de id e nome.
    // Se o produto tem ID mas não tem nome (ex: criado no fluxo de "Novo na Categoria"), tratamos como criação parcial (não edição completa).
    const isEditingMode = !!product.id && !!product.name;
    
    // Se é edição, inicia no Passo 1 (Identidade) para agilizar, mas permite voltar ao 0 (Tipo).
    const [step, setStep] = useState(isEditingMode ? 1 : 0);
    
    const [categories, setCategories] = useState<string[]>([]);
    const [showExitConfirmation, setShowExitConfirmation] = useState(false);

    const [pricingMode, setPricingMode] = useState<'SIMPLE' | 'VARIANTS'>((product.variants && product.variants.length > 0) ? 'VARIANTS' : 'SIMPLE');
    
    const [formData, setFormData] = useState<Partial<Product>>({
        id: product.id || Math.random().toString(36).substr(2, 9),
        name: product.name || '', description: product.description || '', price: product.price || 0,
        category: product.category || 'Individual', imageUrl: product.imageUrl || '',
        type: product.type, // Garante que o tipo vindo do banco seja inicializado
        tags: product.tags || [], available: product.available !== false, needsPreparation: product.needsPreparation !== false, prepTime: product.prepTime || 15,
        sku: product.sku || '', costPrice: product.costPrice || 0, packagingFee: product.packagingFee || 0, laborCost: product.laborCost || 0, cardFee: product.cardFee || 0, discount: product.discount || 0, discountType: product.discountType || 'FIXED', discountExpiry: product.discountExpiry || '',
        stockControlEnabled: product.stockControlEnabled || false, currentStock: product.currentStock || 0, minStock: product.minStock || 0, measureUnit: product.measureUnit || 'UN', extraGroups: product.extraGroups || []
    });

    const [variants, setVariants] = useState<ProductVariant[]>(product.variants || []);
    const [visibleFields, setVisibleFields] = useState({ discount: !!product.discount, costs: !!product.costPrice, sku: !!product.sku });

    useEffect(() => { setCategories(storageService.getCategories()); }, []);
    
    const handleChange = (field: keyof Product, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
    const handleAttemptClose = () => setShowExitConfirmation(true);
    const confirmExit = () => { setShowExitConfirmation(false); onClose(); };
    const cancelExit = () => setShowExitConfirmation(false);

    const isStepValid = useMemo(() => {
        if (step === 0) return !!formData.type;
        if (step === 1) return !!formData.name?.trim();
        if (step === 2) {
            if (pricingMode === 'SIMPLE') return (formData.price || 0) > 0;
            if (pricingMode === 'VARIANTS') return variants.length > 0 && variants.every(v => v.price > 0 && v.name);
        }
        if (step === 4) return !!formData.category;
        return true;
    }, [step, formData, pricingMode, variants]);

    const handleSave = () => {
        if (!isStepValid) return;
        let finalPrice = formData.price || 0;
        let finalVariants = pricingMode === 'VARIANTS' ? variants : [];
        if (pricingMode === 'VARIANTS') finalPrice = Math.min(...variants.map(v => v.price));
        onSave({ ...formData, price: finalPrice, variants: finalVariants } as Product);
    };

    const handleBack = () => {
        if (step > 0) {
            setStep(s => s - 1);
        } else {
            handleAttemptClose();
        }
    };

    const steps = [
        { id: 0, title: 'Definição' }, { id: 1, title: 'Identidade' }, 
        { id: 2, title: 'Precificação' }, { id: 3, title: 'Logística' }, 
        { id: 4, title: 'Categoria e Complementos' }
    ];
    const progressPercentage = ((step + 1) / steps.length) * 100;

    return (
        <BaseModal onClose={handleAttemptClose} className="max-w-[90vw] w-full h-[90vh]" hideCloseButton={true}>
            <div className="flex flex-col h-full bg-white dark:bg-surface-dark rounded-[1.5rem] overflow-hidden shadow-2xl relative border border-gray-100 dark:border-gray-800">
                <div className="relative flex flex-col justify-center px-10 py-6 bg-white dark:bg-surface-dark z-20 shrink-0">
                    <div className="flex justify-between items-center mb-1">
                        <div className="flex-1 min-w-0 pr-4">
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none truncate">
                                {formData.name?.trim() || (isEditingMode ? 'Editar Produto' : 'Novo Produto')}
                            </h2>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Passo {step + 1} de {steps.length} • {steps[step]?.title}</p>
                        </div>
                        <button onClick={handleAttemptClose} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-full hover:bg-red-50 hover:text-[#EA1D2C] transition-colors"><X className="w-5 h-5" /></button>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gray-100 dark:bg-gray-800">
                        <div className="h-1 bg-[#EA1D2C] transition-all duration-500 ease-out shadow-[0_0_10px_rgba(234,29,44,0.4)] absolute bottom-0 left-0" style={{ width: `${progressPercentage}%` }} />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 no-scrollbar bg-[#F8F9FA] dark:bg-black/20">
                    {step === 0 && <Step0TypeSelection selectedType={formData.type} onSelect={(t) => handleChange('type', t)} />}
                    {step === 1 && <Step1BasicData formData={formData} onChange={handleChange} categories={categories} />}
                    {step === 2 && <Step2Pricing formData={formData} onChange={handleChange} pricingMode={pricingMode} setPricingMode={setPricingMode} variants={variants} setVariants={setVariants} visibleFields={visibleFields} setVisibleFields={setVisibleFields} />}
                    {step === 3 && <Step2Logistics formData={formData} onChange={handleChange} />}
                    {step === 4 && <Step3CategoryComplements formData={formData} onChange={handleChange} categories={categories} />}
                </div>

                <div className="p-5 px-10 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark shrink-0 z-20 flex justify-between items-center">
                    <button 
                        onClick={handleBack} 
                        className="px-8 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all border-2 border-[#EA1D2C] text-[#EA1D2C] hover:bg-[#EA1D2C]/5 bg-white"
                    >
                        {step === 0 ? 'Cancelar' : <><ChevronLeft className="w-4 h-4 stroke-[3]" /> Voltar</>}
                    </button>
                    <button onClick={step === 0 ? () => setStep(1) : (step < 4 ? () => setStep(s => s + 1) : handleSave)} disabled={step === 0 ? !formData.type : !isStepValid} className="bg-[#EA1D2C] disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-12 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#D41F28] transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg">
                        {step === 0 ? (<>Começar <Play className="w-4 h-4 fill-current" /></>) : step < 4 ? (<>Próximo <ChevronRight className="w-4 h-4 stroke-[3]" /></>) : (<>Salvar Item <CheckCircle className="w-4 h-4 stroke-[3]" /></>)}
                    </button>
                </div>

                {showExitConfirmation && (
                    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-[fadeIn_0.2s]">
                        <div className="bg-white dark:bg-surface-dark p-8 rounded-[32px] shadow-2xl max-w-md w-full text-center animate-[slideUp_0.3s]">
                            <div className="size-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#EA1D2C] animate-bounce">
                                <AlertTriangle className="w-10 h-10 stroke-[1.5]" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                                {isEditingMode ? 'Cancelar Edição?' : 'Cancelar Criação?'}
                            </h3>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
                                {isEditingMode 
                                    ? 'Tem certeza que deseja sair? Todas as alterações não salvas neste produto serão perdidas.' 
                                    : 'Tem certeza que deseja desistir? Todas as informações preenchidas para este novo produto serão perdidas.'}
                            </p>
                            <div className="flex gap-3">
                                <button onClick={cancelExit} className="flex-1 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-slate-600 dark:text-slate-300 rounded-2xl font-black text-sm uppercase tracking-wider transition-all">
                                    Voltar
                                </button>
                                <button onClick={confirmExit} className="flex-1 py-4 bg-[#EA1D2C] hover:bg-red-700 text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-red-500/20 transition-all active:scale-95">
                                    Sim, Sair
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </BaseModal>
    );
};