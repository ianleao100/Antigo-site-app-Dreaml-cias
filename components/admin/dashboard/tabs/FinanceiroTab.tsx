
import React from 'react';
import { useAdminAnalytics } from '../../../../hooks/core/useAdminAnalytics';
import { TrendChart } from '../TrendChart';
import { GeoMapSection } from '../GeoMapSection';
import { SalesProfileSection } from './finance/SalesProfileSection';
import { Zap, TrendingUp, Bike, ShoppingBag, Utensils, HelpCircle, Clock } from 'lucide-react';
import { formatCurrency } from '../../../../shared/utils/mathEngine';

interface FinanceiroTabProps {
    dateFilter: string;
    customRange?: { start: string, end: string };
}

export const FinanceiroTab: React.FC<FinanceiroTabProps> = ({ dateFilter, customRange }) => {
    const analytics = useAdminAnalytics(dateFilter, customRange);
    const { 
        totalRevenue, totalCount, avgTicket, newCustomersCount,
        prevRevenue, prevCount, prevTicket, prevNewCustomers,
        channelPerformance, trendData, hourlyVolumeData, dailyVolumeData, paymentData,
        heatMapPoints, topNeighborhoods
    } = analytics;

    const getChannelIcon = (name: string) => {
        const style = "w-6 h-6 text-[#EA1D2C]";
        if (name.includes('Delivery')) return <Bike className={style} />;
        if (name.includes('Retirada')) return <ShoppingBag className={style} />;
        if (name.includes('Mesa')) return <Utensils className={style} />;
        return <Zap className={style} />;
    };

    const getChannelMetrics = (name: string) => {
        let topDish = 'Hambúrguer Clássico';
        if (name.includes('Delivery')) topDish = 'Combo Família';
        if (name.includes('Mesa')) topDish = 'Prato Executivo';
        if (name.includes('Retirada')) topDish = 'Marmita Fit';

        let time = '15 min';
        if (name.includes('Delivery')) time = '35 min';
        if (name.includes('Mesa')) time = '20 min';
        if (name.includes('Retirada')) time = '10 min';

        return { topDish, time };
    };

    const channelTooltips: Record<string, string> = {
        'Venda Rápida': 'Representa as vendas diretas feitas no balcão/PDV sem ocupação de mesa.',
        'Mesa': 'Pedidos realizados presencialmente nas mesas da loja.',
        'Retirada': 'Pedidos feitos para o cliente buscar no estabelecimento.',
        'Delivery': 'Pedidos entregues no endereço do cliente.'
    };

    const orderedChannels = [
        { key: 'Delivery', label: 'Delivery' },
        { key: 'Retirada / Balcão', label: 'Retirada' },
        { key: 'Mesa (Presencial)', label: 'Mesa' },
        { key: 'Venda Direta PDV', label: 'Venda Rápida' }
    ];

    const calculatedChannels = (() => {
        const rawData = orderedChannels.map(ord => {
            const found = channelPerformance.find((c: any) => c.name === ord.key);
            return {
                ...found,
                displayName: ord.label,
                revenue: found?.revenue || 0,
                orders: found?.orders || 0
            };
        });

        const totalCalcRevenue = rawData.reduce((acc, curr) => acc + curr.revenue, 0);

        if (totalCalcRevenue === 0) {
            return rawData.map(d => ({ ...d, share: 0 }));
        }

        let shares = rawData.map((d, index) => {
            const rawShare = (d.revenue / totalCalcRevenue) * 100;
            return {
                ...d,
                rawShare,
                share: Math.floor(rawShare * 10) / 10,
                originalIndex: index
            };
        });

        const currentSum = shares.reduce((acc, curr) => acc + curr.share, 0);
        const diff = Math.round((100 - currentSum) * 10);

        if (diff > 0) {
            const sortedByDecimal = [...shares].sort((a, b) => {
                const decimalA = a.rawShare - a.share;
                const decimalB = b.rawShare - b.share;
                return decimalB - decimalA;
            });

            for (let i = 0; i < diff; i++) {
                const targetIndex = sortedByDecimal[i % sortedByDecimal.length].originalIndex;
                shares[targetIndex].share += 0.1;
            }
        }
        return shares;
    })();

    return (
        <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
            <TrendChart 
                data={trendData} 
                periodLabel={dateFilter}
                summary={{ 
                    sales: totalRevenue, orders: totalCount, ticket: avgTicket, newCustomers: newCustomersCount,
                    sales_prev: prevRevenue, orders_prev: prevCount, ticket_prev: prevTicket, newCustomers_prev: prevNewCustomers
                }} 
            />

            <div className="w-full bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 relative z-10">
                <div className="mb-6">
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-[#EA2831]" />
                        <h3 className="text-lg font-black text-slate-900">Vendas por Canal</h3>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {calculatedChannels.map((chn: any) => {
                        const metrics = getChannelMetrics(chn.displayName);
                        const ticket = chn.orders > 0 ? chn.revenue / chn.orders : 0;
                        
                        return (
                            <div key={chn.displayName} className="bg-slate-50/50 p-6 rounded-[24px] border border-slate-100 hover:border-[#EA2831]/30 transition-all group flex flex-col relative">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3 w-full">
                                        <div className="shrink-0">{getChannelIcon(chn.displayName)}</div>
                                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                            <h4 className="text-sm font-bold text-slate-700 leading-tight truncate" title={chn.displayName}>
                                                {chn.displayName}
                                            </h4>
                                            <div className="group/tooltip relative flex items-center justify-center cursor-help shrink-0">
                                                <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-[#EA1D2C] transition-colors" />
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-white text-[#374151] text-[10px] font-medium leading-relaxed rounded-xl shadow-xl border border-gray-100 opacity-0 group-hover/tooltip:opacity-100 transition-all pointer-events-none z-[9999] text-center translate-y-2 group-hover/tooltip:translate-y-0">
                                                    <strong className="text-slate-900 block mb-1">Definição</strong>
                                                    {channelTooltips[chn.displayName] || 'Informações sobre este canal de venda.'}
                                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-sm font-black text-[#1F2937] shrink-0 tracking-tight">
                                        {chn.share.toFixed(1)}%
                                    </div>
                                </div>
                                
                                <div className="mb-2">
                                    <p className="text-2xl font-black text-slate-900 tracking-tight">{formatCurrency(chn.revenue)}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-100 px-1.5 py-0.5 rounded uppercase">{chn.orders} pedidos</span>
                                        <span className="text-[10px] font-bold text-slate-400">•</span>
                                        <span className="text-[10px] font-bold text-slate-500">Ticket Médio: {formatCurrency(ticket)}</span>
                                    </div>
                                </div>

                                <div className="h-px w-full bg-slate-200/50 my-3"></div>

                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs">🏆</span>
                                        <p className="text-[10px] text-slate-500 font-medium">Mais vendido: <strong className="text-slate-700">{metrics.topDish}</strong></p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-3 h-3 text-slate-400" />
                                        <p className="text-[10px] text-slate-500 font-medium">Tempo Médio: <strong className="text-slate-700">{metrics.time}</strong></p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <SalesProfileSection 
                hourlyData={hourlyVolumeData} 
                dailyData={dailyVolumeData || []} 
                paymentData={paymentData} 
                dateFilter={dateFilter} 
            />
            <GeoMapSection points={heatMapPoints} topNeighborhoods={topNeighborhoods} />
        </div>
    );
};
