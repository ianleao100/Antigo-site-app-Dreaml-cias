
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChefHat, Bike, CheckCircle, BarChart2, Truck, AlertTriangle, TrendingUp, Eye, TrendingDown } from 'lucide-react';
import { useAdminAnalytics } from '../../../../hooks/core/useAdminAnalytics';
import { formatCurrency } from '../../../../shared/utils/mathEngine';

interface OperacionalTabProps {
    dateFilter: string;
    customRange?: { start: string, end: string };
}

export const OperacionalTab: React.FC<OperacionalTabProps> = ({ dateFilter, customRange }) => {
    const analytics = useAdminAnalytics(dateFilter, customRange);
    const { 
        avgAcceptance = 0, avgPrep = 0, avgDelivery = 0, 
        funnelData = [], lowConversionProducts = [], abcProducts = [],
        dispatchPerformance = { under10: 0, over20: 0 }, bagAlerts = { driversAtLimit: 0, activeDrivers: 0 }
    } = analytics || {};

    const TimeCard = ({ label, time, icon: Icon, color }: any) => (
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100 flex items-center justify-between group h-full">
            <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
                <span className={`text-3xl font-black ${color}`}>{time ?? 0} <span className="text-sm text-slate-300">min</span></span>
            </div>
            <div className={`size-14 rounded-2xl flex items-center justify-center ${color?.replace('text-', 'bg-')?.replace('600', '50').replace('500', '50') ?? 'bg-slate-50'} ${color ?? 'text-slate-600'} group-hover:scale-110 transition-transform`}>
                <Icon className="w-7 h-7" />
            </div>
        </div>
    );

    const getAbcBadge = (classification: string) => {
        if (classification === 'A') return 'bg-green-100 text-green-700 border-green-200';
        if (classification === 'B') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        return 'bg-gray-100 text-gray-600 border-gray-200';
    };

    const safeFunnel = Array.isArray(funnelData) ? funnelData : [];
    const safeABC = Array.isArray(abcProducts) ? abcProducts : [];
    const safeLowConv = Array.isArray(lowConversionProducts) ? lowConversionProducts : [];

    const dispatchData = [{ name: '< 10 min', value: dispatchPerformance?.under10 ?? 0 }, { name: '> 20 min', value: dispatchPerformance?.over20 ?? 0 }];
    const bagData = [{ name: 'Bag Cheia (6+)', value: bagAlerts?.driversAtLimit ?? 0 }, { name: 'Disponíveis', value: Math.max(0, (bagAlerts?.activeDrivers ?? 0) - (bagAlerts?.driversAtLimit ?? 0)) }];

    const tooltipStyle = {
        backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #F3F4F6', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', color: '#374151', fontSize: '12px', fontWeight: '600'
    };

    return (
        <div className="space-y-6 animate-[fadeIn_0.3s_ease-out] w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <TimeCard label="Tempo de Aceite" time={avgAcceptance} icon={CheckCircle} color="text-blue-600" />
                <TimeCard label="Tempo de Cozinha" time={avgPrep} icon={ChefHat} color="text-orange-500" />
                <TimeCard label="Tempo de Entrega" time={avgDelivery} icon={Bike} color="text-green-600" />
            </div>

            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col w-full">
                <div className="mb-6 flex justify-between items-end flex-wrap gap-4">
                    <div>
                        <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><Truck className="w-5 h-5 text-[#EA2831]" /> Expedição & Logística</h3>
                        <p className="text-xs font-bold text-slate-400 mt-1">Eficiência de saída e capacidade de frota</p>
                    </div>
                    {(bagAlerts?.driversAtLimit ?? 0) > 0 && (
                        <div className="bg-red-50 text-red-600 px-4 py-2 rounded-xl flex items-center gap-2 border border-red-100 animate-pulse">
                            <AlertTriangle className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Gargalo Detectado</span>
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col justify-center items-center text-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tempo Médio de Preparo</span>
                        <div className="relative">
                            <span className="text-5xl font-black text-slate-900 tracking-tighter">{avgPrep ?? 0}</span>
                            <span className="absolute -right-8 bottom-2 text-xs font-bold text-slate-400">min</span>
                        </div>
                    </div>
                    <div className="flex flex-col h-40">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center">Performance de Saída</span>
                        <div className="flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dispatchData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" tick={{fontSize: 10, fontWeight: 700}} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={tooltipStyle} />
                                    <Bar dataKey="value" barSize={30} radius={[4, 4, 0, 0]}>
                                        {dispatchData.map((e, i) => <Cell key={i} fill={i === 0 ? "#22c55e" : "#EA2831"} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="flex flex-col h-40">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center">Frota (Bags)</span>
                        <div className="flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={bagData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" tick={{fontSize: 10, fontWeight: 700}} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={tooltipStyle} />
                                    <Bar dataKey="value" barSize={30} radius={[4, 4, 0, 0]}>
                                        {bagData.map((e, i) => <Cell key={i} fill={i === 0 ? "#EA2831" : "#3b82f6"} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col min-h-[400px]">
                    <div className="mb-6"><h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-[#EA2831]" /> Funil de Conversão</h3></div>
                    <div className="flex-1 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={safeFunnel} layout="vertical" margin={{ left: 0 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" /><XAxis type="number" hide /><YAxis dataKey="name" type="category" width={100} tick={{fontSize: 11, fontWeight: 700}} axisLine={false} tickLine={false} /><Tooltip cursor={{fill: '#f8fafc'}} contentStyle={tooltipStyle} /><Bar dataKey="value" barSize={32} radius={[0, 8, 8, 0]}>{safeFunnel.map((e, i) => <Cell key={i} fill={e?.fill ?? '#EA2831'} />)}</Bar></BarChart></ResponsiveContainer></div>
                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
                        <div><span className="text-[10px] font-bold text-slate-400 uppercase">Visualizações</span><p className="text-lg font-black text-slate-700">{safeFunnel?.[0]?.value ?? 0}</p></div>
                        <div><span className="text-[10px] font-bold text-slate-400 uppercase">Sacola</span><p className="text-lg font-black text-orange-500">{Math.round(((safeFunnel?.[1]?.value ?? 0) / (safeFunnel?.[0]?.value || 1)) * 100)}%</p></div>
                        <div><span className="text-[10px] font-bold text-slate-400 uppercase">Conversão</span><p className="text-lg font-black text-[#EA2831]">{Math.round(((safeFunnel?.[2]?.value ?? 0) / (safeFunnel?.[0]?.value || 1)) * 100)}%</p></div>
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex-1">
                        <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2"><BarChart2 className="w-4 h-4 text-[#EA2831]" /> Curva ABC</h3></div>
                        <div className="space-y-3 max-h-[220px] overflow-y-auto no-scrollbar">
                            {safeABC.map((p, i) => (<div key={i} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100"><div className="flex items-center gap-3"><span className={`size-6 rounded flex items-center justify-center text-[10px] font-black border ${getAbcBadge(p?.classification ?? 'C')}`}>{p?.classification ?? 'C'}</span><span className="text-sm font-bold text-slate-700 line-clamp-1">{p?.name ?? 'Produto'}</span></div><div className="flex items-center gap-4"><span className="text-xs font-bold text-slate-500">{p?.current ?? 0} un.</span><span className="text-xs font-black text-slate-900">{formatCurrency(p?.revenue ?? 0)}</span></div></div>))}
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex-1">
                        <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2 mb-4"><Eye className="w-4 h-4 text-red-500" /> Baixa Conversão</h3>
                        <div className="space-y-3">{safeLowConv.map((p, i) => (<div key={i} className="flex items-center justify-between p-3 rounded-xl bg-red-50/50 border border-red-100"><span className="text-sm font-bold text-slate-700">{p?.name ?? 'Produto'}</span><div className="flex flex-col items-end leading-none"><span className="text-[10px] font-bold text-slate-400">{p?.views ?? 0} views</span><div className="flex items-center gap-1 mt-1 text-red-500"><span className="text-xs font-black">{p?.sales ?? 0} vendas</span><TrendingDown className="w-3 h-3" /></div></div></div>))}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};
