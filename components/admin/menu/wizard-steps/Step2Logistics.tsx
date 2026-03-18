import React from 'react';
import { Product } from '../../../../types';
import { Archive, ChefHat, AlertCircle, CheckCircle, Ban, Minus, Plus } from 'lucide-react';

interface Step2LogisticsProps {
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
}

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="group relative flex items-center justify-center ml-1 cursor-help">
        <div className="size-3.5 border border-slate-300 rounded-full flex items-center justify-center bg-transparent transition-colors hover:bg-slate-100">
            <span className="text-slate-500 font-bold text-[9px] leading-none">?</span>
        </div>
        {/* Tooltip Max Z-Index */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 p-3 bg-white border border-gray-100 text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[99999] text-center font-medium -translate-y-2 group-hover:translate-y-0">
            {text}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white"></div>
        </div>
    </div>
);

const CounterInput: React.FC<{ value: number; onChange: (v: number) => void; label?: string; suffix?: string; className?: string }> = ({ value, onChange, label, suffix, className = '' }) => (
    <div className={`flex flex-col items-center gap-0.5 ${className}`}>
        {label && <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{label}</span>}
        <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-0.5 h-9 shadow-sm w-full relative">
            <button 
                onClick={() => onChange(Math.max(0, (value || 0) - 1))}
                className="size-7 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-gray-700 text-slate-400 hover:text-[#EA1D2C] transition-all active:scale-90 shrink-0 z-10"
            >
                <Minus className="w-3 h-3 stroke-[3]" />
            </button>
            <div className="relative flex-1 min-w-0 h-full flex items-center justify-center px-1">
                <input 
                    type="number" 
                    value={value || 0} 
                    onChange={(e) => onChange(parseInt(e.target.value) || 0)}
                    className={`w-full h-full text-center bg-transparent border-none p-0 text-sm font-black text-slate-900 dark:text-white focus:ring-0 appearance-none ${suffix ? 'pr-3' : ''}`}
                />
                {suffix && <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[8px] font-bold text-slate-400 pointer-events-none">{suffix}</span>}
            </div>
            <button 
                onClick={() => onChange((value || 0) + 1)}
                className="size-7 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-gray-700 text-slate-400 hover:text-[#EA1D2C] transition-all active:scale-90 shrink-0 z-10"
            >
                <Plus className="w-3 h-3 stroke-[3]" />
            </button>
        </div>
    </div>
);

export const Step2Logistics: React.FC<Step2LogisticsProps> = ({ formData, onChange }) => {
    
    // Tipos que exibem controles de cozinha
    const showKitchenControls = ['PREPARED', 'PIZZA', 'DRINK', 'COMBO'].includes(formData.type || 'PREPARED');
    const showNoKitchenMessage = ['READY', 'INDUSTRIAL'].includes(formData.type || '');

    const ToggleSwitch = ({ isOn, onToggle }: { isOn: boolean, onToggle: () => void }) => (
        <div onClick={onToggle} className={`w-9 h-5 rounded-full p-0.5 cursor-pointer transition-colors shrink-0 ${isOn ? 'bg-green-500' : 'bg-gray-300'}`}>
            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${isOn ? 'translate-x-4' : 'translate-x-0'}`}></div>
        </div>
    );

    return (
        <div className="flex flex-col gap-3 animate-[fadeIn_0.3s]">
            
            {/* 1. Disponibilidade */}
            <div className="bg-white dark:bg-surface-dark px-3 py-3 rounded-[20px] shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between transition-all hover:shadow-md">
                <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl ${formData.available ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {formData.available ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">Disponibilidade</h4>
                        <p className="text-[9px] font-medium text-slate-500">{formData.available ? 'Visível no cardápio' : 'Item pausado'}</p>
                    </div>
                </div>
                <ToggleSwitch isOn={!!formData.available} onToggle={() => onChange('available', !formData.available)} />
            </div>

            {/* 2. Controle de Estoque (Layout Em Linha Otimizado) */}
            <div className="bg-white dark:bg-surface-dark px-3 py-4 rounded-[20px] shadow-sm border border-gray-100 dark:border-gray-800 transition-all hover:shadow-md flex items-center justify-between gap-2 overflow-hidden">
                <div className="flex items-center gap-2 shrink-0">
                    <div className="p-2 bg-red-50 rounded-xl text-[#EA1D2C]"><Archive className="w-4 h-4" /></div>
                    <div className={formData.stockControlEnabled ? "hidden sm:block" : ""}>
                        <div className="flex items-center gap-1">
                            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight whitespace-nowrap">Controle de Estoque</h3>
                            <InfoTooltip text="Ative para gerenciar a quantidade disponível." />
                        </div>
                        {!formData.stockControlEnabled && <p className="text-[9px] font-medium text-slate-500">Infinito</p>}
                    </div>
                </div>

                {formData.stockControlEnabled && (
                    <div className="flex items-center gap-2 flex-1 justify-end mr-2 animate-[fadeIn_0.3s]">
                        <CounterInput 
                            label="Estoque Atual" 
                            value={formData.currentStock || 0} 
                            onChange={(v) => onChange('currentStock', v)}
                            className="w-36"
                        />
                        <CounterInput 
                            label="Estoque Mínimo" 
                            value={formData.minStock || 0} 
                            onChange={(v) => onChange('minStock', v)}
                            className="w-36"
                        />
                    </div>
                )}
                
                <ToggleSwitch isOn={!!formData.stockControlEnabled} onToggle={() => onChange('stockControlEnabled', !formData.stockControlEnabled)} />
            </div>

            {/* 3. Tempo de Preparo (Layout Em Linha Otimizado) */}
            <div className="bg-white dark:bg-surface-dark px-3 py-4 rounded-[20px] shadow-sm border border-gray-100 dark:border-gray-800 transition-all hover:shadow-md flex flex-col justify-center min-h-[64px]">
                {showKitchenControls ? (
                    <div className="flex items-center justify-between gap-2 w-full">
                        <div className="flex items-center gap-2 shrink-0">
                            <div className="p-2 bg-red-50 rounded-xl text-[#EA1D2C]"><ChefHat className="w-4 h-4" /></div>
                            <div className={formData.needsPreparation ? "hidden sm:block" : ""}>
                                <div className="flex items-center gap-1">
                                    <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight whitespace-nowrap">Tempo de Preparo</h3>
                                    <InfoTooltip text="Item enviado para a tela da cozinha." />
                                </div>
                                {!formData.needsPreparation && <p className="text-[9px] font-medium text-slate-500">Imediato</p>}
                            </div>
                        </div>

                        {formData.needsPreparation && (
                            <div className="flex items-center justify-end flex-1 mr-2 animate-[fadeIn_0.3s]">
                                <CounterInput 
                                    label="Tempo Médio" 
                                    suffix="min" 
                                    value={formData.prepTime || 0} 
                                    onChange={(v) => onChange('prepTime', v)}
                                    className="w-36"
                                />
                            </div>
                        )}
                        
                        <ToggleSwitch isOn={!!formData.needsPreparation} onToggle={() => onChange('needsPreparation', !formData.needsPreparation)} />
                    </div>
                ) : showNoKitchenMessage && (
                    <div className="w-full flex items-center justify-center gap-2 text-slate-400">
                        <Ban className="w-4 h-4 text-slate-300" />
                        <div>
                            <h4 className="font-black text-slate-500 dark:text-white uppercase tracking-wide text-[10px]">Sem Preparo</h4>
                            <p className="text-[9px] font-bold">Item não passa pela cozinha.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};