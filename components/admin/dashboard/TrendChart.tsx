
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, Tooltip } from 'recharts';
import { DollarSign, ShoppingBag, TrendingUp, Users, ArrowUpRight, ArrowDownRight, HelpCircle } from 'lucide-react';
import { formatCurrency } from '../../../shared/utils/mathEngine';

interface TrendChartProps {
    data: any[];
    periodLabel: string;
    summary: { 
        sales: number; orders: number; ticket: number; newCustomers: number;
        sales_prev: number; orders_prev: number; ticket_prev: number; newCustomers_prev: number;
    };
}

const CustomTooltip = ({ active, payload, label, metricId, metricLabel, periodLabel }: any) => {
    if (active && payload && Array.isArray(payload) && payload.length > 0) {
        const currentData = payload.find((p: any) => p.dataKey === metricId);
        const prevData = payload.find((p: any) => p.dataKey === `${metricId}_prev`);

        const current = currentData?.value ?? 0;
        const previous = prevData?.value ?? 0;
        
        const diff = current - previous;
        const percent = previous !== 0 ? (diff / previous) * 100 : (current > 0 ? 100 : 0);
        const formatValue = (val: number) => (metricId === 'sales' || metricId === 'ticket') ? formatCurrency(val) : val.toString();
        
        let headerText = payload[0]?.payload?.tooltipTitle || label;

        if (periodLabel === 'Hoje') {
            const hour = label.replace(/\D/g, '');
            headerText = `Hoje às ${hour}:00`;
        }

        let percentText = '';
        let comparisonText = '';
        let suffixText = '';
        let colorClass = '';

        if (diff === 0) {
            percentText = '0.0%';
            comparisonText = 'IGUAL';
            suffixText = 'ao período anterior';
            colorClass = 'text-[#EA1D2C]'; 
        } else if (diff > 0) {
            percentText = `+${Math.abs(percent).toFixed(1)}%`;
            comparisonText = 'maior';
            suffixText = 'que no período anterior';
            colorClass = 'text-emerald-600'; 
        } else {
            percentText = `-${Math.abs(percent).toFixed(1)}%`;
            comparisonText = 'menor';
            suffixText = 'que no período anterior';
            colorClass = 'text-[#EA1D2C]'; 
        }

        return (
            <div className="bg-white p-4 rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] border border-gray-100 min-w-[240px] max-w-[300px] z-[9999]">
                <p className="text-[10px] font-black text-[#374151] mb-3 uppercase tracking-wider border-b border-gray-50 pb-2 text-center">
                    {headerText}
                </p>
                
                <div className="space-y-2 mb-4">
                    <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[#EA1D2C]">Período Atual</span>
                        <span className="font-black text-[#EA1D2C]">{formatValue(current)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[#9CA3AF]">Período Anterior</span>
                        <span className="font-black text-[#9CA3AF]">{formatValue(previous)}</span>
                    </div>
                </div>

                <div className="pt-3 border-t border-gray-100">
                    <p className="text-[10px] font-medium text-slate-500 leading-tight text-center">
                        {metricLabel} <span className={`${colorClass} font-bold`}>
                            {percentText} {comparisonText}
                        </span> {suffixText}.
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

export const TrendChart: React.FC<TrendChartProps> = ({ data, summary, periodLabel }) => {
    const [activeMetric, setActiveMetric] = useState<'sales' | 'orders' | 'ticket' | 'newCustomers'>('sales');
    const [tooltipInfo, setTooltipInfo] = useState<{ id: string, rect: DOMRect } | null>(null);
    const safeData = Array.isArray(data) ? data : [];

    const getDelta = (id: string) => {
        const current = summary?.[id as keyof typeof summary] ?? 0;
        const prev = summary?.[`${id}_prev` as keyof typeof summary] ?? 0;
        if (prev === 0) return current === 0 ? 0 : 100;
        return ((current - prev) / prev) * 100;
    };

    const metrics = [
        { 
            id: 'sales', 
            label: 'Valor de Vendas', 
            icon: DollarSign,
            description: (
                <p className="text-slate-600 leading-relaxed">
                    Exibe o faturamento bruto total do período selecionado. A porcentagem indica se o valor financeiro subiu ou desceu em relação ao mesmo intervalo de tempo anterior.
                </p>
            )
        },
        { 
            id: 'orders', 
            label: 'Número de Pedidos', 
            icon: ShoppingBag,
            description: (
                <p className="text-slate-600 leading-relaxed">
                    Contagem total de pedidos finalizados. Ajuda a entender o volume de demanda da sua loja e a variação da atividade operacional comparada ao período anterior.
                </p>
            )
        },
        { 
            id: 'ticket', 
            label: 'Ticket Médio', 
            icon: TrendingUp,
            description: (
                <p className="text-slate-600 leading-relaxed">
                    Representa o valor médio gasto por pedido. É calculado dividindo o faturamento total pelo número de pedidos. Indica se seus clientes estão gastando mais ou menos em cada compra.
                </p>
            )
        },
        { 
            id: 'newCustomers', 
            label: 'Novos Clientes', 
            icon: Users,
            description: (
                <p className="text-slate-600 leading-relaxed">
                    Mostra quantos clientes realizaram a primeira compra na sua loja neste período. Essencial para medir a eficácia das suas campanhas de marketing e aquisição.
                </p>
            )
        },
    ];

    const metricNames: Record<string, string> = {
        sales: 'Valor de Vendas',
        orders: 'Número de Pedidos',
        ticket: 'Ticket Médio',
        newCustomers: 'Novos Clientes'
    };

    return (
        <div className="w-full bg-white dark:bg-surface-dark rounded-[24px] shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-100 dark:border-gray-800">
                {metrics.map((m) => {
                    const delta = getDelta(m.id);
                    const isPositive = delta >= 0;
                    const isActive = activeMetric === m.id;
                    
                    return (
                        <button 
                            key={m.id} 
                            onClick={() => setActiveMetric(m.id as any)} 
                            className={`p-5 flex flex-col items-center text-center gap-2 transition-all relative group ${isActive ? 'bg-gray-50/80' : ''}`}
                        >
                            <div className="flex items-center gap-2">
                                <m.icon className="w-4 h-4 text-[#EA1D2C]" />
                                <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">{m.label}</span>
                                <div 
                                    onMouseEnter={(e) => setTooltipInfo({ id: m.id, rect: e.currentTarget.getBoundingClientRect() })}
                                    onMouseLeave={() => setTooltipInfo(null)}
                                    className="text-slate-500 hover:text-[#EA1D2C] transition-colors p-1"
                                >
                                    <HelpCircle className="w-3.5 h-3.5" />
                                </div>
                            </div>
                            
                            <div className="flex items-baseline gap-2">
                                <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                    {(m.id === 'sales' || m.id === 'ticket') 
                                        ? formatCurrency(summary?.[m.id as keyof typeof summary] ?? 0) 
                                        : (summary?.[m.id as keyof typeof summary] ?? 0)}
                                </div>
                                <div className={`flex items-center gap-0.5 text-[10px] font-bold ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                                    {isPositive ? <ArrowUpRight className="size-3" strokeWidth={3} /> : <ArrowDownRight className="size-3" strokeWidth={3} />}
                                    {isPositive ? '+' : ''}{delta.toFixed(1)}%
                                </div>
                            </div>

                            {isActive && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#EA2831]"></div>}
                        </button>
                    );
                })}
            </div>
            
            {tooltipInfo && createPortal(
                (() => {
                    const isTop = tooltipInfo.rect.top < 180;
                    const isRight = tooltipInfo.rect.left > window.innerWidth - 320;
                    return (
                        <div 
                            className="fixed z-[9999] p-5 bg-white text-[#374151] text-[10px] font-medium leading-relaxed rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] border border-gray-100 animate-[fadeIn_0.2s] pointer-events-none text-left"
                            style={{ 
                                top: isTop ? tooltipInfo.rect.bottom + 12 : tooltipInfo.rect.top - 12, 
                                left: isRight ? tooltipInfo.rect.right : tooltipInfo.rect.left + tooltipInfo.rect.width/2, 
                                transform: isRight 
                                    ? `translate(-100%, ${isTop ? '0' : '-100%'})`
                                    : `translate(-50%, ${isTop ? '0' : '-100%'})`,
                                maxWidth: '300px',
                                width: 'max-content'
                            }}
                        >
                            {metrics.find(m => m.id === tooltipInfo.id)?.description}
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

            <div className="p-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={safeData}>
                        <defs>
                            <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#EA2831" stopOpacity={0.1}/><stop offset="95%" stopColor="#EA2831" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                            dataKey="label" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 9, fill: '#94a3b8'}} 
                            dy={10} 
                            padding={{ left: 16, right: 16 }} 
                            interval="preserveStartEnd"
                        />
                        <Tooltip content={<CustomTooltip metricId={activeMetric} metricLabel={metricNames[activeMetric]} periodLabel={periodLabel} />} />
                        <Area type="monotone" dataKey={`${activeMetric}_prev`} stroke="#9CA3AF" strokeWidth={2} fill="transparent" strokeDasharray="4 4" />
                        <Area type="monotone" dataKey={activeMetric} stroke="#EA2831" strokeWidth={3} fillOpacity={1} fill="url(#colorMetric)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="px-6 pb-6 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-gray-50 dark:border-gray-800 pt-4 mt-[-10px]">
                <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 text-center md:text-left">
                    Dados de <strong className="text-[#EA1D2C]">{metricNames[activeMetric]}</strong> de <strong className="text-slate-600 dark:text-slate-300">{periodLabel}</strong> em comparação com o período anterior
                </p>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-0.5 bg-[#EA2831] rounded-full"></div>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">Período Atual</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-0.5 bg-gray-400 dark:bg-gray-500 rounded-full border-t border-dashed border-white"></div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Período Anterior</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
