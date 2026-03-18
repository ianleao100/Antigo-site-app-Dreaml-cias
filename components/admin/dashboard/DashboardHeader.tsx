
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
    Calendar as CalendarIcon, X, HelpCircle, 
    DollarSign, Users, Activity, ShoppingBag, Megaphone, ChevronDown, Check
} from 'lucide-react';
import { DashboardTab } from './DashboardTabs';
import { CustomDatePicker } from '../../ui/CustomDatePicker';

interface DashboardHeaderProps {
    dateFilter: string;
    setDateFilter: (filter: string) => void;
    customRange: { start: string, end: string };
    setCustomRange: (range: { start: string, end: string }) => void;
    activeTab: DashboardTab;
    setActiveTab: (tab: DashboardTab) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ 
    dateFilter, setDateFilter, customRange, setCustomRange, activeTab, setActiveTab
}) => {
    const [showCustomRangeModal, setShowCustomRangeModal] = useState(false);
    const [isPresetDropdownOpen, setIsPresetDropdownOpen] = useState(false);
    const [activePicker, setActivePicker] = useState<'START' | 'END' | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const tabsRef = useRef<Record<string, HTMLButtonElement | null>>({});
    const [lineStyle, setLineStyle] = useState({ left: 0, width: 0 });
    const [tooltipRect, setTooltipRect] = useState<DOMRect | null>(null);

    const tabs = [
        { id: 'VENDAS', label: 'Vendas', icon: DollarSign },
        { id: 'OPERACAO', label: 'Operação', icon: Activity },
        { id: 'CLIENTES', label: 'Clientes', icon: Users },
        { id: 'PEDIDOS', label: 'Pedidos', icon: ShoppingBag },
        { id: 'MARKETING', label: 'Marketing', icon: Megaphone },
    ];

    const presets = ['Hoje', '7 dias', '15 dias', '30 dias', '3 meses', '6 meses', '1 ano'];

    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setDate(today.getDate() - 365);
    
    const startObj = customRange.start ? new Date(customRange.start) : undefined;
    const endObj = customRange.end ? new Date(customRange.end) : undefined;

    useEffect(() => {
        const activeBtn = tabsRef.current[activeTab];
        if (activeBtn) setLineStyle({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
    }, [activeTab]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsPresetDropdownOpen(false);
                setShowCustomRangeModal(false);
                setActivePicker(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleStartDateChange = (val: string) => {
        const newStart = new Date(val);
        const currentEnd = customRange.end ? new Date(customRange.end) : null;
        let newEnd = customRange.end;
        if (currentEnd && newStart > currentEnd) {
            newEnd = val;
        }
        setCustomRange({ start: val, end: newEnd });
        setActivePicker('END');
    };

    const handleEndDateChange = (val: string) => {
        setCustomRange({ ...customRange, end: val });
        setDateFilter('Customizado');
        setActivePicker(null);
        setShowCustomRangeModal(false);
    };

    const applyCustomRange = () => {
        if (customRange.start && customRange.end) {
            setDateFilter('Customizado');
            setShowCustomRangeModal(false);
        } else {
            alert("Por favor, selecione ambas as datas.");
        }
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
    };

    const getPeriodLabel = () => {
        if (dateFilter === 'Customizado' && customRange.start && customRange.end) {
            return `${formatDate(customRange.start)} - ${formatDate(customRange.end)}`;
        }
        return dateFilter === 'Customizado' ? 'Personalizado' : dateFilter;
    };

    return (
        <div className="flex flex-col xl:flex-row justify-between items-center gap-6 mb-4 px-0 pb-6 border-b border-gray-200 dark:border-gray-800 transition-all">
            <div className="relative flex items-center gap-3 shrink-0 w-full xl:w-auto justify-center xl:justify-start pb-4 xl:pb-0">
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">
                    Desempenho
                </h1>
                <div 
                    onMouseEnter={(e) => setTooltipRect(e.currentTarget.getBoundingClientRect())}
                    onMouseLeave={() => setTooltipRect(null)}
                    className="cursor-help text-slate-400 hover:text-[#EA1D2C] transition-colors"
                >
                    <HelpCircle className="w-5 h-5" />
                </div>
                
                {tooltipRect && createPortal(
                    (() => {
                        const isTop = tooltipRect.top < 180;
                        const isRight = tooltipRect.left > window.innerWidth - 320;
                        
                        return (
                            <div 
                                className="fixed z-[9999] p-5 bg-white text-[#374151] text-xs font-medium leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] border border-gray-100 animate-[fadeIn_0.2s] pointer-events-none"
                                style={{ 
                                    top: isTop ? tooltipRect.bottom + 12 : tooltipRect.top - 12, 
                                    left: isRight ? tooltipRect.right : tooltipRect.left + tooltipRect.width / 2, 
                                    transform: isRight 
                                        ? `translate(-100%, ${isTop ? '0' : '-100%'})` 
                                        : `translate(-50%, ${isTop ? '0' : '-100%'})`,
                                    maxWidth: '300px',
                                    width: 'max-content'
                                }}
                            >
                                Acompanhe a <strong className="text-slate-900">saúde do seu negócio</strong> através de métricas de <strong className="text-slate-900">vendas</strong>, comportamento de <strong className="text-slate-900">clientes</strong> e eficiência <strong className="text-slate-900">operacional</strong>.
                                <div 
                                    className={`absolute w-3 h-3 bg-white border-r border-gray-100 transform rotate-45 ${
                                        isTop 
                                            ? 'top-[-6px] border-t border-b-0' 
                                            : 'bottom-[-6px] border-b border-t-0'
                                    }`}
                                    style={{
                                        left: isRight ? 'auto' : '50%',
                                        right: isRight ? '20px' : 'auto',
                                        transform: isRight ? 'rotate(45deg)' : 'translate(-50%, 0) rotate(45deg)'
                                    }}
                                ></div>
                            </div>
                        );
                    })(),
                    document.body
                )}
            </div>

            <div className="flex-1 w-full xl:w-auto flex justify-center">
                <div className="flex items-center gap-8 relative px-2 pt-1 pb-0 overflow-x-auto no-scrollbar">
                    {tabs.map(tab => {
                        const isActive = activeTab === tab.id;
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                ref={el => tabsRef.current[tab.id] = el}
                                onClick={() => setActiveTab(tab.id as DashboardTab)}
                                className={`flex items-center gap-2 pb-5 text-sm font-bold transition-all relative whitespace-nowrap group ${
                                    isActive ? 'text-[#EA1D2C]' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[3px]' : 'stroke-[2px]'}`} />
                                {tab.label}
                            </button>
                        );
                    })}
                    <div 
                        className="absolute bottom-0 h-[3px] bg-[#EA1D2C] rounded-t-full shadow-[0_-2px_6px_rgba(234,40,49,0.3)] transition-all duration-300 ease-in-out"
                        style={{ left: lineStyle.left, width: lineStyle.width }}
                    />
                </div>
            </div>

            <div className="relative z-[110] shrink-0 w-full xl:w-auto flex justify-center xl:justify-end pb-4 xl:pb-2" ref={dropdownRef}>
                <div className="flex items-center bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-2xl h-[46px] shadow-sm min-w-[200px] hover:border-[#EA1D2C]/30 transition-all">
                    <button 
                        onClick={() => {setShowCustomRangeModal(!showCustomRangeModal); setIsPresetDropdownOpen(false); setActivePicker(null);}} 
                        className={`h-full px-3.5 flex items-center justify-center border-r border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-l-2xl ${showCustomRangeModal ? 'bg-red-50' : ''}`}
                        title="Período Personalizado"
                    >
                        <CalendarIcon className="w-4 h-4 text-[#EA1D2C]" />
                    </button>
                    <button onClick={() => {setIsPresetDropdownOpen(!isPresetDropdownOpen); setShowCustomRangeModal(false);}} className="flex-1 flex items-center justify-between px-4 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-r-2xl h-full">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-white">
                            {getPeriodLabel()}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isPresetDropdownOpen ? 'rotate-180 text-[#EA1D2C]' : ''}`} />
                    </button>
                </div>

                {isPresetDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-full bg-white dark:bg-surface-dark rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-[slideUp_0.1s_ease-out] z-50">
                        {presets.map(p => (
                            <button key={p} onClick={() => {setDateFilter(p); setIsPresetDropdownOpen(false)}} className={`w-full text-left px-4 py-2.5 text-xs font-bold uppercase tracking-wide flex items-center justify-between hover:bg-red-50 hover:text-[#EA1D2C] ${dateFilter === p ? 'bg-red-50 text-[#EA1D2C]' : 'text-slate-600'}`}>{p}{dateFilter === p && <Check className="w-3.5 h-3.5" />}</button>
                        ))}
                    </div>
                )}

                {showCustomRangeModal && (
                    <div className="absolute top-full right-0 mt-2 p-6 bg-white dark:bg-surface-dark rounded-[24px] shadow-2xl border border-gray-100 dark:border-gray-700 z-[110] w-[320px] animate-[slideUp_0.2s_ease-out]">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-xs font-black uppercase tracking-widest text-[#EA1D2C]">Período Customizado</h4>
                            <button onClick={() => setShowCustomRangeModal(false)}><X className="w-4 h-4 text-slate-300" /></button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">Início</label>
                                <CustomDatePicker 
                                    value={customRange.start} 
                                    onChange={handleStartDateChange} 
                                    placeholder="Data inicial" 
                                    minDate={oneYearAgo}
                                    maxDate={today}
                                    isOpen={activePicker === 'START'}
                                    onOpenChange={(open) => setActivePicker(open ? 'START' : null)}
                                    rangeStart={startObj}
                                    rangeEnd={endObj}
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">Fim</label>
                                <CustomDatePicker 
                                    value={customRange.end} 
                                    onChange={handleEndDateChange} 
                                    placeholder="Data final"
                                    minDate={customRange.start ? new Date(customRange.start) : oneYearAgo}
                                    maxDate={today}
                                    isOpen={activePicker === 'END'}
                                    onOpenChange={(open) => setActivePicker(open ? 'END' : null)}
                                    rangeStart={startObj}
                                    rangeEnd={endObj}
                                />
                            </div>
                            <button onClick={applyCustomRange} className="w-full py-3.5 bg-[#EA1D2C] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all hover:bg-red-700">Aplicar Período</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
