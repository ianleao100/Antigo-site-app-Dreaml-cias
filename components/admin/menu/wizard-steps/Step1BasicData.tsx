import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../../../../types';
import { ProductMediaUpload } from '../ProductMediaUpload';
import { ProductBasicForm } from '../ProductBasicForm';
import { 
    Users, Scale, Leaf, Wheat, Milk, Award, Heart, 
    Crown, Zap, Flame, Home, ShieldCheck, 
    Sparkles, AlertCircle, Rocket, Star, Cookie,
    Thermometer, Snowflake, Cloud, Wind, Candy, Sprout,
    Minus, Plus, Check, Feather, AlertTriangle, ChevronDown
} from 'lucide-react';

interface Step1BasicDataProps {
    formData: Partial<Product>;
    onChange: (field: keyof Product, value: any) => void;
    categories: string[];
}

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="group relative flex items-center justify-center ml-1.5 cursor-help">
        <div className="size-4 border border-slate-300 rounded-full flex items-center justify-center bg-transparent transition-colors hover:bg-slate-100 group-hover:border-[#EA1D2C]">
            <span className="text-slate-500 font-bold text-[10px] leading-none group-hover:text-[#EA1D2C]">?</span>
        </div>
        {/* Tooltip Max Z-Index - Match FieldLabel tooltip style exactly */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-white border border-gray-100 text-[#374151] text-[10px] leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[99999] text-center font-medium translate-y-2 group-hover:translate-y-0 normal-case">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
        </div>
    </div>
);

const TAG_GROUPS = [
    { title: 'Destaques', tags: [ { id: 'BEST_SELLER', label: 'Campeão', icon: Crown }, { id: 'NEW_RELEASE', label: 'Lançamento', icon: Rocket }, { id: 'LIMITED_EDITION', label: 'Limitado', icon: Sparkles }, { id: 'WEEK_HIGHLIGHT', label: 'Destaque', icon: Star } ] },
    { title: 'Preparo', tags: [ { id: 'ARTISANAL', label: 'Artesanal', icon: Award }, { id: 'ORGANIC', label: 'Orgânico', icon: Sprout }, { id: 'NO_PRESERVATIVES', label: 'Sem Conservantes', icon: ShieldCheck }, { id: 'HOUSE_RECIPE', label: 'Receita da Casa', icon: Home }, { id: 'GOURMET', label: 'Gourmet', icon: Star } ] },
    { title: 'Restrições', tags: [ { id: 'CONTAINS_GLUTEN', label: 'Contém Glúten', icon: AlertCircle }, { id: 'CONTAINS_MILK', label: 'Contém Leite', icon: Milk }, { id: 'CONTAINS_PEANUTS', label: 'Contém Amendoim', icon: Cookie }, { id: 'CONTAINS_EGGS', label: 'Contém Ovos', icon: AlertTriangle }, { id: 'CONTAINS_SOY', label: 'Contém Soja', icon: AlertTriangle } ] },
    { title: 'Saúde', tags: [ { id: 'LOW_CARB', label: 'Low Carb', icon: Zap }, { id: 'GLUTEN_FREE', label: 'Zero Glúten', icon: Wheat }, { id: 'ZERO_SODIUM', label: 'Sem Sódio', icon: Heart }, { id: 'VEGAN', label: 'Vegano', icon: Leaf }, { id: 'VEGETARIAN', label: 'Vegetariano', icon: Sprout } ] },
    { title: 'Sabor', tags: [ { id: 'SPICY', label: 'Picante', icon: Flame }, { id: 'SWEET_SOUR', label: 'Agridoce', icon: Candy }, { id: 'SMOKED', label: 'Defumado', icon: Wind }, { id: 'MILD', label: 'Suave', icon: Feather }, { id: 'INTENSE', label: 'Intenso', icon: Zap } ] },
    { title: 'Temperatura', tags: [ { id: 'HOT', label: 'Quente', icon: Thermometer }, { id: 'COLD', label: 'Gelado', icon: Snowflake }, { id: 'AMBIENT', label: 'Ambiente', icon: Cloud } ] }
];

export const Step1BasicData: React.FC<Step1BasicDataProps> = (props) => {
    const [isUnitOpen, setIsUnitOpen] = useState(false);
    const unitContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (unitContainerRef.current && !unitContainerRef.current.contains(event.target as Node)) {
                setIsUnitOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleTagToggle = (id: string) => {
        const current = props.formData.dietaryRestrictions || [];
        props.onChange('dietaryRestrictions', current.includes(id) ? current.filter(r => r !== id) : [...current, id]);
    };

    const servingSize = props.formData.servingSize || 0;
    const isServingApplicable = servingSize > 0;
    
    const weight = props.formData.weight || 0;
    const isWeightApplicable = weight > 0;

    return (
        <div className="flex flex-col gap-6 animate-[fadeIn_0.3s]">
            <div className="bg-white dark:bg-surface-dark rounded-[32px] shadow-sm border border-gray-100 dark:border-gray-800 p-8 flex flex-col lg:flex-row gap-8 items-stretch">
                <div className="w-full lg:w-[280px] shrink-0"><ProductMediaUpload imageUrl={props.formData.imageUrl || ''} productName={props.formData.name || ''} onImageChange={(url) => props.onChange('imageUrl', url)} hideInput={false} /></div>
                <div className="flex-1 w-full flex flex-col">
                    <div className="mb-4 border-b border-gray-100 dark:border-gray-800 pb-2"><h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Identidade do Produto</h3></div>
                    <ProductBasicForm formData={props.formData} onChange={props.onChange} categories={props.categories} hideCategory={true} expandDescription={true} />
                </div>
            </div>

            <div className="bg-white dark:bg-surface-dark rounded-[32px] shadow-sm border border-gray-100 dark:border-gray-800 p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4 flex flex-col gap-8 border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-gray-800 pb-6 lg:pb-0 lg:pr-6">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">Capacidade e Logística<InfoTooltip text="Informe aqui a capacidade de atendimento deste item e suas especificações físicas para controle de entrega e embalagem." /></h3>
                        
                        <div className="space-y-8">
                            {/* Serve até X pessoas */}
                            <div>
                                <label className="text-[10px] font-black text-[#374151] dark:text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                                    <Users className="w-4 h-4 text-[#EA1D2C]" /> Serve até X pessoas
                                </label>
                                <div className="flex items-center gap-3 h-11">
                                    <div className="flex-1 max-w-[160px] flex items-center justify-between bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1 transition-all">
                                        <button 
                                            onClick={() => props.onChange('servingSize', Math.max(0, servingSize - 1))} 
                                            className="size-9 flex items-center justify-center text-slate-400 hover:text-[#EA1D2C] hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-all active:scale-90 shadow-sm border border-transparent hover:border-gray-100"
                                        >
                                            <Minus className="w-4 h-4 stroke-[3]" />
                                        </button>
                                        <span className={`flex-1 text-center font-black text-lg ${servingSize === 0 ? 'text-slate-300 dark:text-slate-600' : 'text-slate-900 dark:text-white'}`}>
                                            {servingSize}
                                        </span>
                                        <button 
                                            onClick={() => props.onChange('servingSize', servingSize + 1)} 
                                            className="size-9 flex items-center justify-center text-slate-400 hover:text-[#EA1D2C] hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-all active:scale-90 shadow-sm border border-transparent hover:border-gray-100"
                                        >
                                            <Plus className="w-4 h-4 stroke-[3]" />
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => props.onChange('servingSize', isServingApplicable ? 0 : 1)} 
                                        className={`h-11 px-4 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 border ${!isServingApplicable ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white' : 'bg-white border-[#EA1D2C] text-slate-700 hover:bg-red-50 dark:bg-gray-800 dark:text-slate-300 dark:border-[#EA1D2C]/50'}`}
                                    >
                                        {!isServingApplicable && <Check className="w-3 h-3 stroke-[3]" />}
                                        Não se aplica
                                    </button>
                                </div>
                            </div>

                            {/* Peso / Volume */}
                            <div>
                                <label className="text-[10px] font-black text-[#374151] dark:text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                                    <Scale className="w-4 h-4 text-[#EA1D2C]" /> Peso / Volume
                                </label>
                                <div className="flex items-center gap-3 h-11">
                                    <div className="flex-1 max-w-[160px] relative h-full group">
                                        <input 
                                            type="number" 
                                            value={weight === 0 ? '' : weight} 
                                            onChange={e => {
                                                const val = parseFloat(e.target.value);
                                                props.onChange('weight', isNaN(val) ? 0 : val);
                                            }} 
                                            className="w-full h-full pl-4 pr-16 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-black text-slate-900 dark:text-white focus:border-[#EA1D2C] focus:ring-0 transition-all placeholder:text-slate-300 outline-none" 
                                            placeholder="0.00" 
                                        />
                                        <div className="absolute right-1 top-1 bottom-1 w-16 border-l border-gray-200 dark:border-gray-700" ref={unitContainerRef}>
                                            <button onClick={() => setIsUnitOpen(!isUnitOpen)} className="w-full h-full flex items-center justify-center gap-1 bg-transparent hover:bg-white dark:hover:bg-gray-700 rounded-r-lg transition-colors text-slate-600 dark:text-gray-300 font-black text-xs uppercase group-focus-within:text-[#EA1D2C]">
                                                {props.formData.measureUnit || 'G'} <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isUnitOpen ? 'rotate-180 text-[#EA1D2C]' : ''}`} />
                                            </button>
                                            {isUnitOpen && (
                                                <div className="absolute top-full right-0 mt-2 w-24 bg-white dark:bg-surface-dark border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden z-[9999] animate-[slideDown_0.1s_ease-out]">
                                                    {['G', 'KG', 'ML', 'L'].map(u => (
                                                        <button key={u} onClick={() => { props.onChange('measureUnit', u); setIsUnitOpen(false); }} className={`w-full py-2.5 text-center text-xs font-black hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-[#EA1D2C] transition-colors ${props.formData.measureUnit === u ? 'text-[#EA1D2C] bg-red-50/50' : 'text-slate-600 dark:text-gray-300'}`}>{u}</button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => props.onChange('weight', isWeightApplicable ? 0 : 100)} 
                                        className={`h-11 px-4 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 border ${!isWeightApplicable ? 'bg-[#EA1D2C] border-[#EA1D2C] text-white' : 'bg-white border-[#EA1D2C] text-slate-700 hover:bg-red-50 dark:bg-gray-800 dark:text-slate-300 dark:border-[#EA1D2C]/50'}`}
                                    >
                                        {!isWeightApplicable && <Check className="w-3 h-3 stroke-[3]" />}
                                        Não se aplica
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-8"><h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-3 mb-4">Etiquetas</h3><div className="space-y-3">{TAG_GROUPS.map(group => (<div key={group.title} className="flex flex-col sm:flex-row sm:items-center gap-3 py-0.5"><h4 className="text-[10px] font-black text-[#1F2937] dark:text-slate-300 uppercase tracking-widest min-w-[80px] shrink-0">{group.title}</h4><div className="flex flex-wrap gap-2">{group.tags.map(tag => { const isSelected = (props.formData.dietaryRestrictions || []).includes(tag.id); const Icon = tag.icon || Star; return (<button key={tag.id} onClick={() => handleTagToggle(tag.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black transition-all border-2 active:scale-95 ${isSelected ? 'bg-red-50 border-[#EA1D2C] text-[#EA1D2C]' : 'bg-white border-gray-100 text-slate-500 hover:border-gray-200 hover:bg-gray-50'}`}><Icon className="w-3 h-3" /> {tag.label.toUpperCase()}</button>); })}</div></div>))}</div></div>
                </div>
            </div>
        </div>
    );
};