import React from 'react';
import { Product } from '../../../../types';
import { Truck, CheckCircle, AlertCircle, Archive, ChefHat, Clock, Ban } from 'lucide-react';

interface ProductLogisticsSectionProps {
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
}

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="group relative flex items-center justify-center ml-1.5 cursor-help">
        <div className="size-4 border border-slate-300 rounded-full flex items-center justify-center bg-transparent transition-colors hover:bg-slate-100">
            <span className="text-slate-500 font-bold text-[10px] leading-none">?</span>
        </div>
        {/* Tooltip Max Z-Index */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-white border border-gray-100 text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[99999] text-center font-medium translate-y-2 group-hover:translate-y-0">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
        </div>
    </div>
);

const FieldLabel: React.FC<{ children: React.ReactNode, tooltip: string }> = ({ children, tooltip }) => (
    <div className="flex items-center gap-1 mb-1.5 ml-1">
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">{children}</label>
        <InfoTooltip text={tooltip} />
    </div>
);

export const ProductLogisticsSection: React.FC<ProductLogisticsSectionProps> = ({ formData, onChange }) => {
    
    // Grupos de Lógica
    const showKitchenControls = ['PREPARED', 'PIZZA', 'DRINK'].includes(formData.type || '');
    const showNoKitchenMessage = ['READY', 'INDUSTRIAL'].includes(formData.type || '');

    // Componente de Switch Padronizado
    const ToggleSwitch = ({ isOn, onToggle }: { isOn: boolean, onToggle: () => void }) => (
        <div onClick={onToggle} className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-colors shrink-0 ${isOn ? 'bg-green-500' : 'bg-gray-300'}`}>
            <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${isOn ? 'translate-x-5' : 'translate-x-0'}`}></div>
        </div>
    );

    return (
        <div className="flex flex-col gap-5 animate-[fadeIn_0.3s]">
            
            {/* 1. Card de Disponibilidade */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[24px] shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between transition-all hover:shadow-md">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${formData.available ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {formData.available ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wide">Disponibilidade</h4>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">{formData.available ? 'Visível no cardápio' : 'Item pausado'}</p>
                    </div>
                </div>
                <ToggleSwitch isOn={!!formData.available} onToggle={() => onChange('available', !formData.available)} />
            </div>

            {/* 2. Card de Estoque */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[24px] shadow-sm border border-gray-100 dark:border-gray-800 transition-all hover:shadow-md">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-50 rounded-2xl text-[#EA1D2C]"><Archive className="w-6 h-6" /></div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wide">Controle de Estoque</h3>
                                <InfoTooltip text="Gerencie a quantidade disponível em tempo real. O produto ficará indisponível automaticamente ao chegar a zero." />
                            </div>
                            <p className="text-xs font-medium text-slate-500 mt-0.5">Gerenciar quantidades</p>
                        </div>
                    </div>
                    <ToggleSwitch isOn={!!formData.stockControlEnabled} onToggle={() => onChange('stockControlEnabled', !formData.stockControlEnabled)} />
                </div>

                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${formData.stockControlEnabled ? 'max-h-40 opacity-100 mt-6' : 'max-h-0 opacity-0 mt-0'}`}>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-gray-100">
                        <div>
                            <FieldLabel tooltip="Quantidade total disponível para venda. Será decrementada a cada pedido confirmado.">Quantidade Atual</FieldLabel>
                            <input type="number" value={formData.currentStock} onChange={e => onChange('currentStock', parseInt(e.target.value))} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl font-bold text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#EA1D2C]" />
                        </div>
                        <div>
                            <FieldLabel tooltip="Nível de alerta para reposição. O sistema avisará quando o estoque atingir este valor.">Quantidade Mínima</FieldLabel>
                            <input type="number" value={formData.minStock} onChange={e => onChange('minStock', parseInt(e.target.value))} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl font-bold text-sm text-slate-700 dark:text-white focus:ring-2 focus:ring-[#EA1D2C]" />
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Card de Cozinha / Logística */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[24px] shadow-sm border border-gray-100 dark:border-gray-800 transition-all hover:shadow-md">
                {showKitchenControls && (
                    <>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-50 rounded-2xl text-[#EA1D2C]"><ChefHat className="w-6 h-6" /></div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wide">Precisa ser preparado</h3>
                                        <InfoTooltip text="Define se o item deve ser enviado para a fila de produção da cozinha. Isso afeta o cálculo do tempo total de entrega." />
                                    </div>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5">Enviar para cozinha</p>
                                </div>
                            </div>
                            <ToggleSwitch isOn={!!formData.needsPreparation} onToggle={() => onChange('needsPreparation', !formData.needsPreparation)} />
                        </div>
                        
                        <div className={`overflow-hidden transition-all duration-500 ease-in-out ${formData.needsPreparation ? 'max-h-40 opacity-100 mt-6' : 'max-h-0 opacity-0 mt-0'}`}>
                            <div className="pt-4 border-t border-dashed border-gray-100">
                                <FieldLabel tooltip="Tempo médio estimado para a confecção do prato. Este valor é somado ao tempo de deslocamento para a previsão de entrega.">Tempo de Preparo (min)</FieldLabel>
                                <div className="relative mt-1">
                                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input 
                                        type="number" 
                                        value={formData.prepTime} 
                                        onChange={e => onChange('prepTime', parseInt(e.target.value))} 
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl font-black text-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-[#EA1D2C]" 
                                    />
                                </div>
                                <p className="text-[10px] font-medium text-slate-400 mt-2 leading-relaxed ml-1">Este tempo será somado à estimativa de entrega.</p>
                            </div>
                        </div>
                    </>
                )}

                {showNoKitchenMessage && (
                    <div className="flex flex-col items-center justify-center text-center text-slate-400 py-2">
                        <Ban className="w-8 h-8 mb-2 text-slate-300" />
                        <h4 className="font-black text-slate-700 dark:text-white uppercase tracking-wide text-xs">Sem Preparo</h4>
                        <p className="text-[10px] font-bold mt-0.5">Item não passa pela cozinha.</p>
                    </div>
                )}
            </div>
        </div>
    );
};