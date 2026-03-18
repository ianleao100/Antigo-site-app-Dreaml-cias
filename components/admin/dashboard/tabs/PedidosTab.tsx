
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Clock, MapPin, AlertCircle, Calendar, CheckCircle, Timer, Zap, TrendingUp } from 'lucide-react';
import { useAdminAnalytics } from '../../../../hooks/core/useAdminAnalytics';
import { DashboardGeoMap } from '../../tabs/DashboardGeoMap';
import { formatCurrency } from '../../../../shared/utils/mathEngine';

interface PedidosTabProps {
    dateFilter: string;
    customRange?: { start: string, end: string };
}

const HEATMAP_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const HEATMAP_HOURS = Array.from({ length: 24 }, (_, i) => i);

export const PedidosTab: React.FC<PedidosTabProps> = ({ dateFilter, customRange }) => {
    const analytics = useAdminAnalytics(dateFilter, customRange);
    const { 
        avgAcceptance = 0, avgPrep = 0, avgDelivery = 0, heatMapPoints = [],
        cancellationStats = [], volumeHeatmap = [], categoryEfficiency = [], channelComparison = [], 
        qualityMetrics = { score: 100, onTimeRate: 100, complaintRate: 0 }
    } = analytics || {};

    const timelineData = [
        { name: 'Aceite', value: avgAcceptance ?? 0, fill: '#3b82f6' },
        { name: 'Preparo', value: avgPrep ?? 0, fill: '#f97316' },
        { name: 'Entrega', value: avgDelivery ?? 0, fill: '#22c55e' }
    ];

    const safeHeatmap = Array.isArray(volumeHeatmap) ? volumeHeatmap : [];
    const maxHeat = Math.max(...(safeHeatmap.length ? safeHeatmap.flat().filter(v => typeof v === 'number') : [1]), 1);

    const tooltipStyle = {
        backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #F3F4F6', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', color: '#374151', fontSize: '12px', fontWeight: '600'
    };

    return (
        <div className="space-y-8 animate-[fadeIn_0.3s_ease-out] w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col h-[350px]">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-6"><Clock className="w-5 h-5 text-[#EA2831]" /> Tempos Médios</h3>
                    <div className="flex-1 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={timelineData} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" /><XAxis type="number" hide /><YAxis dataKey="name" type="category" width={80} tick={{fontSize: 11, fontWeight: 700}} axisLine={false} tickLine={false} /><Tooltip formatter={(val: any) => `${val} min`} contentStyle={tooltipStyle} /><Bar dataKey="value" barSize={32} radius={[0, 8, 8, 0]}>{timelineData.map((e, i) => <Cell key={i} fill={e?.fill ?? '#EA2831'} />)}</Bar></BarChart></ResponsiveContainer></div>
                </div>
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col h-[350px]">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-6"><AlertCircle className="w-5 h-5 text-[#EA2831]" /> Cancelamentos</h3>
                    <div className="flex-1 w-full relative"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={Array.isArray(cancellationStats) ? cancellationStats : []} innerRadius={60} outerRadius={80} dataKey="value">{(Array.isArray(cancellationStats) ? cancellationStats : []).map((e, i) => <Cell key={i} fill={['#ef4444', '#f87171', '#fca5a5'][i % 3]} />)}</Pie><Tooltip contentStyle={tooltipStyle} /><Legend /></PieChart></ResponsiveContainer></div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex flex-col"><h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2 mb-4"><Zap className="w-4 h-4 text-yellow-500" /> Cozinha: + Rápido</h3><div className="flex-1 space-y-3">{(Array.isArray(categoryEfficiency) ? categoryEfficiency : []).map((c, i) => <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100"><span className="text-sm font-bold text-slate-700">{c?.name ?? 'Cat'}</span><span className="text-xs font-black text-slate-900 flex items-center gap-1"><Timer className="w-3 h-3" /> {c?.avgTime ?? 0} min</span></div>)}</div></div>
                <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex flex-col"><h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2 mb-4"><TrendingUp className="w-4 h-4 text-blue-500" /> Ticket Médio / Canal</h3><div className="flex-1"><ResponsiveContainer width="100%" height={180}><BarChart data={Array.isArray(channelComparison) ? channelComparison : []}><XAxis dataKey="name" axisLine={false} tickLine={false} /><YAxis hide /><Tooltip formatter={(val: number) => formatCurrency(val)} contentStyle={tooltipStyle} /><Bar dataKey="ticket" radius={[8, 8, 0, 0]}>{(Array.isArray(channelComparison) ? channelComparison : []).map((e, i) => <Cell key={i} fill={e?.fill ?? '#3b82f6'} />)}</Bar></BarChart></ResponsiveContainer></div></div>
                <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex flex-col justify-between"><h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2 mb-2"><CheckCircle className="w-4 h-4 text-green-500" /> Qualidade</h3><div className="flex items-center justify-center py-4"><div className="relative size-32"><svg className="size-full" viewBox="0 0 36 36"><path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f1f5f9" strokeWidth="3" /><path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray={`${qualityMetrics?.score ?? 100}, 100`} /></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-black text-slate-900">{qualityMetrics?.score ?? 100}</span></div></div></div></div>
            </div>

            <div className="bg-white p-1 rounded-[32px] shadow-sm border border-slate-100 h-[400px] overflow-hidden flex flex-col"><div className="px-8 py-6"><h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><MapPin className="w-5 h-5 text-[#EA2831]" /> Mapa de Entregas</h3></div><div className="flex-1 m-1 rounded-[28px] overflow-hidden border"><DashboardGeoMap points={Array.isArray(heatMapPoints) ? heatMapPoints : []} /></div></div>

            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-6"><Calendar className="w-5 h-5 text-[#EA2831]" /> Volume por Horário</h3>
                <div className="w-full overflow-x-auto no-scrollbar">
                    <div className="flex flex-col gap-2 min-w-[600px] lg:min-w-0">
                        <div className="flex mb-2">
                            <div className="w-16 shrink-0"></div>
                            {HEATMAP_HOURS.map(h => <div key={h} className="flex-1 text-center text-[10px] font-bold text-slate-400 min-w-0">{h}h</div>)}
                        </div>
                        {HEATMAP_DAYS.map((day, dIdx) => (
                            <div key={day} className="flex items-center">
                                <div className="w-16 shrink-0 text-xs font-black text-slate-600 uppercase">{day}</div>
                                {HEATMAP_HOURS.map((h, hIdx) => { 
                                    const value = (Array.isArray(safeHeatmap[dIdx]) ? safeHeatmap[dIdx][h] : 0) || 0; 
                                    const opacity = value / maxHeat; 
                                    return (
                                        <div key={hIdx} className="flex-1 h-8 mx-0.5 rounded-md flex items-center justify-center text-[9px] font-bold text-white transition-all min-w-0" style={{ backgroundColor: value > 0 ? `rgba(234, 40, 49, ${Math.max(0.1, opacity)})` : '#f8fafc' }}>
                                            {value > 0 ? value : ''}
                                        </div>
                                    ); 
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
