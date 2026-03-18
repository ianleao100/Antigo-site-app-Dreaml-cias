import React, { useRef, useEffect } from 'react';
import { Product } from '../../../types';
import { Image as ImageIcon } from 'lucide-react';

interface ProductBasicFormProps {
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
    categories: string[];
    hideCategory?: boolean;
    imageUrl?: string;
    onImageChange?: (url: string) => void;
    expandDescription?: boolean;
}

const FieldLabel: React.FC<{ children: React.ReactNode, tooltip?: string }> = ({ children, tooltip }) => (
    <div className="flex items-center gap-2 mb-1.5 ml-1">
        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest">{children}</label>
        {tooltip && (
            <div className="group relative flex items-center justify-center">
                <div className="size-4 rounded-full flex items-center justify-center cursor-help bg-slate-100 hover:bg-slate-200 transition-colors group-hover:text-[#EA1D2C]">
                    <span className="text-slate-500 font-bold text-[10px] leading-none group-hover:text-[#EA1D2C]">?</span>
                </div>
                {/* Tooltip Force Down & Max Z-Index */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 p-3 bg-white text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] border border-gray-100 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[99999] text-center font-medium -translate-y-2 group-hover:translate-y-0">
                    {tooltip}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white"></div>
                </div>
            </div>
        )}
    </div>
);

export const ProductBasicForm: React.FC<ProductBasicFormProps> = ({ 
    formData, onChange, categories, hideCategory = false, imageUrl, onImageChange, expandDescription = false 
}) => {
    const maxChars = 1000;
    const currentChars = formData.description?.length || 0;
    const textAreaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textAreaRef.current && !expandDescription) {
            textAreaRef.current.style.height = 'auto';
            textAreaRef.current.style.height = textAreaRef.current.scrollHeight + 'px';
        }
    }, [formData.description, expandDescription]);

    return (
        <div className="space-y-4 h-full flex flex-col">
            <div>
                <FieldLabel tooltip="Nome que aparecerá no cardápio para o cliente.">Nome do Produto</FieldLabel>
                <input 
                    value={formData.name} 
                    onChange={e => onChange('name', e.target.value)} 
                    className="w-full px-5 pt-3 pb-4 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 focus:border-[#EA1D2C] focus:bg-white dark:focus:bg-gray-900 rounded-2xl font-black text-lg text-slate-900 dark:text-white outline-none transition-all placeholder:text-gray-300 shadow-sm hover:bg-gray-100 leading-[1.5]" 
                    placeholder="Ex: Combo Smash Burger Duplo" 
                />
            </div>

            {onImageChange && (
                <div>
                    <FieldLabel tooltip="Link direto da imagem.">Link da Imagem</FieldLabel>
                    <div className="relative">
                        <input
                            type="text"
                            value={imageUrl || ''}
                            onChange={e => onImageChange(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 focus:border-[#EA1D2C] focus:bg-white dark:focus:bg-gray-900 rounded-2xl font-medium text-sm text-slate-700 dark:text-white outline-none transition-all placeholder:text-gray-300 shadow-sm hover:bg-gray-100"
                            placeholder="https://..."
                        />
                        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    </div>
                </div>
            )}
            
            <div className={`flex-1 flex flex-col min-h-0 ${expandDescription ? 'flex flex-col' : ''}`}>
                <div className="flex justify-between items-center px-1 mb-1">
                    <FieldLabel tooltip="Detalhamento dos ingredientes. Importante para conversão.">Descrição do Produto</FieldLabel>
                    <span className={`text-[9px] font-bold ${currentChars > maxChars * 0.9 ? 'text-red-500' : 'text-slate-300'}`}>{currentChars}/{maxChars}</span>
                </div>
                <textarea 
                    ref={textAreaRef}
                    value={formData.description} 
                    onChange={e => onChange('description', e.target.value)} 
                    maxLength={maxChars}
                    rows={expandDescription ? undefined : 3}
                    className={`w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 focus:border-[#EA1D2C] focus:bg-white dark:focus:bg-gray-900 rounded-2xl font-medium text-sm text-slate-600 dark:text-gray-300 outline-none transition-all resize-none leading-relaxed shadow-sm overflow-hidden hover:bg-gray-100 ${expandDescription ? 'flex-1 h-full' : 'min-h-[100px]'}`}
                    placeholder="Descreva os ingredientes principais..." 
                />
            </div>

            {!hideCategory && (
                <div>
                    <FieldLabel tooltip="Categoria principal no cardápio.">Categoria</FieldLabel>
                    <select 
                        value={formData.category}
                        onChange={e => onChange('category', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-2xl font-bold text-sm text-slate-700 dark:text-white focus:border-[#EA1D2C] outline-none transition-all"
                    >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
            )}
        </div>
    );
};