import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, CartesianGrid } from 'recharts';
import { Clock, Calendar, Wallet, HelpCircle } from 'lucide-react';
import { formatCurrency } from '../../../../../shared/utils/mathEngine';

interface SalesProfileProps {
    hourlyData: any[];
    dailyData: any[];
    paymentData: any[];
    dateFilter?: string;
}

const fullDayNames: Record<string, string> = {
    'Seg': 'Segunda-feira', 'Ter': 'Terça-feira', 'Qua': 'Quarta-feira',
    'Qui': 'Quinta-feira', 'Sex': 'Sexta-feira', 'Sáb': 'Sábado', 'Dom': 'Domingo'
};

// Componente auxiliar para Tooltip de Seção
const SectionTooltip = ({ text }: { text: string }) => (
    <div className="group relative flex items-center justify-center cursor-help">
        <HelpCircle className="w-4 h-4 text-slate-400 hover:text-[#EA1D2C] transition-colors" />
        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-72 p-4 bg-white text-slate-600 text-[10px] font-medium leading-relaxed rounded-xl shadow-xl border border-gray-100 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[9999] text-center">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
        </div>
    </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const value = Math.round(payload[0].payload.realValue);
        const hour = label.toString().replace('h', '');
        return (
            <div className="bg-white p-3 rounded-xl shadow-[0_4px_20px_-5px_rgba(0,0,0,0.1)] border border-gray-100 text-xs relative z-[9999]">
                <p className="font-bold text-slate-700 mb-1">Horário: {hour} horas</p>
                <p className="font-medium text-slate-500">Média: <span className="font-black text-[#EA1D2C]">{value} pedidos</span></p>
            </div>
        );
    }
    return null;
};

const DailyTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const value = Math.round(payload[0].payload.realValue);
        return (
            <div className="bg-white p-3 rounded-xl shadow-[0_4px_20px_-5px_rgba(0,0,0,0.1)] border border-gray-100 text-xs relative z-[9999]">
                <p className="font-bold text-slate-700 mb-1">{fullDayNames[label] || label}</p>
                <p className="font-medium text-slate-500">Média: <span className="font-black text-[#EA1D2C]">{value} pedidos</span></p>
            </div>
        );
    }
    return null;
};

const ZeroBarShape = (props: any) => {
    const { x, y, width, height, fill, payload } = props;
    if (payload.realValue === 0) return <rect x={x} y={y + height - 2} width={width} height={2} fill={fill} rx={1} />;
    return <path d={`M${x},${y + height} L${x},${y + 4} Q${x},${y} ${x + 4},${y} L${x + width - 4},${y} Q${x + width},${y} ${x + width},${y + 4} L${x + width},${y + height} Z`} fill={fill} />;
};

const CustomBarLabel = (props: any) => {
    const { x, y, width, index, sourceData, height } = props;
    if (!sourceData || !sourceData[index]) return null;
    const item = sourceData[index];
    const textColor = item.realValue === 0 ? (item.isFuture ? '#D1D5DB' : '#9CA3AF') : '#EA1D2C';
    const yPos = item.realValue === 0 ? y + height - 12 : y - 6;
    return <text x={x + width / 2} y={yPos} fill={textColor} textAnchor="middle" fontSize={10} fontWeight={800} style={{ pointerEvents: 'none' }}>{Math.round(item.realValue)}</text>;
};

export const SalesProfileSection: React.FC<SalesProfileProps> = ({ hourlyData = [], dailyData = [], paymentData = [], dateFilter = 'Hoje' }) => {
    const [peakMode, setPeakMode] = useState<'weekday' | 'weekend'>('weekday');

    const tooltipStyle = {
        backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #F3F4F6', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', color: '#374151', fontSize: '12px', fontWeight: '600'
    };

    // --- PROCESSAMENTO DE DADOS ---
    const currentPeakData = useMemo(() => {
        const currentHour = new Date().getHours();
        return Array.from({ length: 24 }, (_, i) => {
            const label = `${i}h`;
            const found = hourlyData.find(d => d.label === label || d.hour === i);
            const rawVal = found ? (peakMode === 'weekday' ? found.weekday : found.weekend) : 0;
            let realValue = Math.round(rawVal > 0 ? rawVal : 0);
            let isFuture = false;
            if (dateFilter === 'Hoje' && i > currentHour) { realValue = 0; isFuture = true; }
            let barColor = '#EA1D2C';
            if (realValue === 0) barColor = isFuture ? '#E5E7EB' : '#9CA3AF';
            return { label, value: realValue === 0 ? 0.2 : realValue, realValue, fill: barColor, isFuture };
        });
    }, [hourlyData, peakMode, dateFilter]);

    const processedDailyData = useMemo(() => {
        const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
        const jsDay = new Date().getDay(); 
        const currentDayIndex = jsDay === 0 ? 6 : jsDay - 1; 
        return weekDays.map((day, index) => {
            const found = dailyData?.find(d => d.label === day);
            let realValue = Math.round(found?.value > 0 ? found.value : 0);
            let isFuture = false;
            let barColor = '#EA1D2C';
            if (dateFilter === 'Hoje') {
                if (index > currentDayIndex) { realValue = 0; isFuture = true; barColor = '#E5E7EB'; }
                else if (realValue === 0) barColor = '#9CA3AF';
                else if (index < currentDayIndex) barColor = '#9CA3AF'; 
            } else if (realValue === 0) barColor = '#9CA3AF';
            return { label: day, value: realValue === 0 ? 0.5 : realValue, realValue, fill: barColor, isFuture };
        });
    }, [dailyData, dateFilter]);

    const bestDay = useMemo(() => {
        const validDays = processedDailyData.filter(d => d.realValue > 0);
        if (!validDays.length) return { label: '---', realValue: 0 };
        return validDays.reduce((max, curr) => curr.realValue > max.realValue ? curr : max, validDays[0]);
    }, [processedDailyData]);

    const peakRangeInfo = useMemo(() => {
        if (currentPeakData.every(d => d.realValue === 0)) return { start: 0, end: 0, value: 0 };
        let maxVal = 0, maxIdx = 0;
        currentPeakData.forEach((d, i) => { if (d.realValue > maxVal) { maxVal = d.realValue; maxIdx = i; } });
        let start = maxIdx, end = maxIdx;
        while (start > 0 && currentPeakData[start - 1].realValue >= maxVal * 0.7) start--;
        while (end < 23 && currentPeakData[end + 1].realValue >= maxVal * 0.7) end++;
        return { start, end: end + 1, value: maxVal };
    }, [currentPeakData]);

    const formattedPeriod = dateFilter === 'Hoje' ? 'hoje' : dateFilter ? dateFilter.toLowerCase() : 'período';
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-[fadeIn_0.3s]">
            {/* CARD 1: HORÁRIOS */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col h-[480px] relative">
                <div className="flex justify-between items-center mb-6 shrink-0 relative z-20">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#EA2831]" /> Horários das Vendas
                        </h3>
                        <SectionTooltip text="Este gráfico detalha o volume de pedidos em cada hora do dia. Utilize esta análise para identificar seus horários de pico, planejar a escala da sua cozinha e criar promoções em horários de menor movimento." />
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex items-center">
                        <button onClick={() => setPeakMode('weekday')} className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all duration-300 ${peakMode === 'weekday' ? 'bg-[#EA1D2C] text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'}`}>Meio da Semana</button>
                        <button onClick={() => setPeakMode('weekend')} className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all duration-300 ${peakMode === 'weekend' ? 'bg-[#EA1D2C] text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'}`}>Final de Semana</button>
                    </div>
                </div>

                <div className="flex-1 w-full min-h-0 relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={currentPeakData} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9CA3AF', fontWeight: 600}} interval={3} />
                            <YAxis hide />
                            <Tooltip content={<CustomTooltip />} cursor={{fill: '#f9fafb'}} wrapperStyle={{ zIndex: 9999 }} />
                            <Bar 
                                dataKey="value" 
                                radius={[4, 4, 0, 0]} 
                                barSize={24} 
                                shape={<ZeroBarShape />} 
                                label={<CustomBarLabel sourceData={currentPeakData} />}
                                isAnimationActive={false}
                            >
                                {currentPeakData.map((entry: any, index: number) => <Cell key={`cell-h-${index}`} fill={entry.fill} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shrink-0 flex flex-col items-center justify-center text-center gap-2 transition-all duration-300">
                    {peakRangeInfo.value > 0 ? (
                        <>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-tight">
                                Seu pico de vendas é das <span className="font-black text-[#EA1D2C]">{peakRangeInfo.start}h até as {peakRangeInfo.end}h</span>.
                            </p>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-tight">
                                Com um pico de <span className="font-black text-[#EA1D2C]">{Math.round(peakRangeInfo.value)} {Math.round(peakRangeInfo.value) === 1 ? 'pedido' : 'pedidos'}</span> no período de <span className="font-bold text-gray-500 dark:text-gray-400">{formattedPeriod}</span>.
                            </p>
                        </>
                    ) : <p className="text-sm font-medium text-gray-400 dark:text-gray-500 leading-tight">Nenhuma venda registrada para o período selecionado.</p>}
                </div>
            </div>

            {/* CARD 2: DIAS */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col h-[480px]">
                <div className="flex items-center gap-2 mb-6">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#EA2831]" /> Dias das Vendas
                    </h3>
                    <SectionTooltip text="Este gráfico mostra a distribuição dos pedidos ao longo da semana. Entenda quais dias trazem maior faturamento para ajustar seu estoque e estratégias de marketing específicas para cada dia." />
                </div>

                <div className="flex-1 relative z-10 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={processedDailyData} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 700, fill: '#4B5563'}} interval={0} />
                            <YAxis hide />
                            <Tooltip content={<DailyTooltip />} cursor={{fill: '#f9fafb'}} wrapperStyle={{ zIndex: 9999 }} />
                            <Bar 
                                dataKey="value" 
                                radius={[6, 6, 6, 6]} 
                                barSize={32} 
                                shape={<ZeroBarShape />} 
                                label={<CustomBarLabel sourceData={processedDailyData} />}
                                isAnimationActive={false}
                            >
                                {processedDailyData.map((entry: any, index: number) => <Cell key={`cell-d-${index}`} fill={entry.fill} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shrink-0 flex flex-col items-center justify-center text-center gap-2 transition-all duration-300">
                    {bestDay.realValue > 0 ? (
                        <>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-tight">
                                Seu dia com mais vendas é <span className="font-black text-[#EA1D2C]">{fullDayNames[bestDay.label] || bestDay.label}</span>.
                            </p>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-tight">
                                Com um total de <span className="font-black text-[#EA1D2C]">{Math.round(bestDay.realValue)} {Math.round(bestDay.realValue) === 1 ? 'pedido' : 'pedidos'}</span> no período de <span className="font-bold text-gray-500 dark:text-gray-400">{formattedPeriod}</span>.
                            </p>
                        </>
                    ) : <p className="text-sm font-medium text-gray-400 dark:text-gray-500 leading-tight">Nenhuma venda registrada para o período selecionado.</p>}
                </div>
            </div>

            {/* CARD 3: PAGAMENTOS */}
            <div className="bg-white dark:bg-surface-dark p-6 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col lg:col-span-2 h-[480px]">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2 mb-2">
                    <Wallet className="w-4 h-4 text-[#EA2831]" /> Pagamentos
                </h3>
                <div className="flex-1 flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 relative z-10 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={paymentData ?? []} 
                                    innerRadius={80} 
                                    outerRadius={110} 
                                    paddingAngle={5} 
                                    dataKey="value" 
                                    stroke="none"
                                    isAnimationActive={false}
                                >
                                    {(paymentData ?? []).map((entry, index) => <Cell key={index} fill={entry?.fill ?? '#EA2831'} />)}
                                </Pie>
                                <Tooltip formatter={(val: number) => formatCurrency(val)} contentStyle={tooltipStyle} wrapperStyle={{ zIndex: 9999 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex-1 flex flex-col justify-center gap-3 overflow-y-auto no-scrollbar lg:pr-8">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Detalhamento</p>
                        {(paymentData ?? []).map((p, i) => (
                            <div key={i} className="flex justify-between items-center px-6 py-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center gap-3">
                                    <div className="size-3 rounded-full" style={{ backgroundColor: p?.fill ?? '#EA2831' }}></div>
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{p?.name ?? 'Método'}</span>
                                </div>
                                <span className="text-sm font-black text-slate-900 dark:text-white">{formatCurrency(p?.value ?? 0)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
