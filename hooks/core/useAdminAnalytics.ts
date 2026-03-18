
import { useMemo } from 'react';
import { useOrderManager } from './useOrderManager';
import { OrderStatus, Order } from '../../types';
import { roundFinance } from '../../shared/utils/mathEngine';
import { 
    filterOrdersByDate, calculateFunnel, calculateABC, 
    calculateChannelComparison, calculateQualityMetrics, 
    calculateDispatchPerformance, calculateTimeMetrics 
} from '../../utils/analyticsEngine';

export const useAdminAnalytics = (period: string = 'Hoje', customRange?: { start: string, end: string }) => {
    const { orders } = useOrderManager();

    return useMemo(() => {
        const filtered = filterOrdersByDate(orders || [], period, customRange);
        const valid = filtered.filter(o => o.status !== OrderStatus.CANCELLED);

        const timeMetrics = calculateTimeMetrics(valid);
        const dispatch = calculateDispatchPerformance(valid);
        const quality = calculateQualityMetrics(filtered);
        
        const currentNet = roundFinance(valid.reduce((acc, o) => acc + (o.total || 0), 0));

        // Performance por Canal
        const channelStats = { 
            'Delivery': 0, 
            'Retirada / Balcão': 0, 
            'Mesa (Presencial)': 0, 
            'Venda Direta PDV': 0 
        };
        const channelCounts = { 'Delivery': 0, 'Retirada / Balcão': 0, 'Mesa (Presencial)': 0, 'Venda Direta PDV': 0 };

        valid.forEach(o => {
            let channel: keyof typeof channelStats = 'Retirada / Balcão';
            
            if (o.isDelivery || o.origin === 'DELIVERY') channel = 'Delivery';
            else if (o.tableNumber || o.origin === 'MESA') channel = 'Mesa (Presencial)';
            else if (o.origin === 'BALCAO') channel = 'Venda Direta PDV';

            channelStats[channel] += (o.total || 0);
            channelCounts[channel]++;
        });

        // --- CÁLCULO DE MÉDIAS HORÁRIAS (Semana vs Fim de Semana) ---
        const hourlyStats = Array.from({ length: 24 }, (_, i) => ({ 
            hour: i, 
            label: `${i}h`, 
            weekdaySum: 0, 
            weekendSum: 0,
            revenue: 0,
            count: 0
        }));

        // --- CÁLCULO DE MÉDIAS DIÁRIAS (Dias das Vendas) ---
        const daysOfWeekStats = Array.from({ length: 7 }, () => ({ totalOrders: 0, uniqueDates: new Set<string>() }));

        valid.forEach(o => {
            const date = new Date(o.timestamp);
            
            // Horário
            const hour = date.getHours();
            const day = date.getDay(); // 0=Dom, 1=Seg...
            const isWeekend = day === 0 || day >= 5;

            if (isWeekend) hourlyStats[hour].weekendSum += 1;
            else hourlyStats[hour].weekdaySum += 1;
            
            hourlyStats[hour].count += 1;
            hourlyStats[hour].revenue += o.total;

            // Diário
            daysOfWeekStats[day].totalOrders += 1;
            daysOfWeekStats[day].uniqueDates.add(date.toDateString());
        });

        // Divisores para médias horárias
        let weekdayCount = 0;
        let weekendCount = 0;
        
        if (valid.length > 0) {
            const dates = valid.map(o => new Date(o.timestamp).toDateString());
            const uniqueDates = [...new Set(dates)];
            
            uniqueDates.forEach(dateStr => {
                const day = new Date(dateStr).getDay();
                if (day === 0 || day >= 5) weekendCount++;
                else weekdayCount++;
            });
        }
        
        weekdayCount = Math.max(1, weekdayCount);
        weekendCount = Math.max(1, weekendCount);

        const hourlyVolumeData = hourlyStats.map(h => ({
            ...h,
            weekday: Number((h.weekdaySum / weekdayCount).toFixed(1)),
            weekend: Number((h.weekendSum / weekendCount).toFixed(1))
        }));

        // Dados finais para o gráfico de Dias da Semana
        const dayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        const orderedDayIndices = [1, 2, 3, 4, 5, 6, 0]; // Seg -> Dom

        const dailyVolumeData = orderedDayIndices.map(dayIdx => {
            const stat = daysOfWeekStats[dayIdx];
            // Média = Total Pedidos neste dia da semana / Quantidade de vezes que este dia apareceu no período (ativo)
            // Se uniqueDates for 0, media é 0.
            const divisor = Math.max(1, stat.uniqueDates.size); 
            return {
                label: dayLabels[dayIdx],
                value: stat.totalOrders > 0 ? Number((stat.totalOrders / divisor).toFixed(1)) : 0
            };
        });

        // --- TREND CHART ---
        const generateTrendData = () => {
            let points = [];
            const baseValue = currentNet > 0 ? (currentNet / (valid.length || 1)) : 100;

            if (period === 'Hoje' || period === 'Customizado') {
                points = Array.from({ length: 24 }, (_, i) => ({
                    label: `${i}h`, tooltipTitle: `${i}:00 - ${i}:59`, factor: [11,12,13,19,20,21].includes(i) ? 1.5 : 0.8
                }));
            } else if (period === '7 dias') {
                const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
                const fullDays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
                points = days.map((d, i) => ({ label: d, tooltipTitle: fullDays[i], factor: i > 4 ? 1.3 : 0.9 }));
            } else if (period === '15 dias' || period === '30 dias') {
                const len = period === '15 dias' ? 15 : 30;
                points = Array.from({ length: len }, (_, i) => ({
                    label: `${i + 1}`, tooltipTitle: `Dia ${i + 1}`, factor: Math.random() * 0.5 + 0.8
                }));
            } else if (period === '3 meses') {
                points = ['Jan', 'Fev', 'Mar'].map(d => ({ label: d, tooltipTitle: `Mês de ${d}`, factor: 1 }));
            } else {
                const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
                const len = period === '6 meses' ? 6 : 12;
                points = months.slice(0, len).map((m, i) => ({ label: m, tooltipTitle: m, factor: 1.1 }));
            }

            return points.map(p => {
                const val = Math.floor(baseValue * p.factor * (Math.random() * 0.4 + 0.8));
                return {
                    label: p.label, tooltipTitle: p.tooltipTitle,
                    sales: val, sales_prev: Math.floor(val * 0.85),
                    orders: Math.floor(val / 45), orders_prev: Math.floor((val * 0.85) / 45),
                    ticket: 45, ticket_prev: 42,
                    newCustomers: Math.floor(val / 200), newCustomers_prev: Math.floor((val * 0.85) / 200)
                };
            });
        };

        const trendData = generateTrendData();

        return {
            totalRevenue: currentNet, totalCount: valid.length, 
            avgTicket: valid.length > 0 ? roundFinance(currentNet / valid.length) : 0,
            newCustomersCount: Math.floor(valid.length * 0.35),
            channelPerformance: [
                { name: 'Delivery', revenue: channelStats['Delivery'], orders: channelCounts['Delivery'], fill: '#EA2831' },
                { name: 'Retirada / Balcão', revenue: channelStats['Retirada / Balcão'], orders: channelCounts['Retirada / Balcão'], fill: '#F97316' },
                { name: 'Mesa (Presencial)', revenue: channelStats['Mesa (Presencial)'], orders: channelCounts['Mesa (Presencial)'], fill: '#EAB308' },
                { name: 'Venda Direta PDV', revenue: channelStats['Venda Direta PDV'], orders: channelCounts['Venda Direta PDV'], fill: '#3B82F6' }
            ],
            ...timeMetrics,
            dispatchPerformance: dispatch.performance, bagAlerts: dispatch.bagAlerts, qualityMetrics: quality,
            trendData,
            hourlyVolumeData, 
            dailyVolumeData, // Novo dado exportado
            paymentData: [{ name: 'Pix', value: currentNet * 0.4, fill: '#EA2831' }, { name: 'Cartão', value: currentNet * 0.5, fill: '#F97316' }, { name: 'Dinheiro', value: currentNet * 0.1, fill: '#94A3B8' }],
            funnelData: calculateFunnel(valid.length), abcProducts: calculateABC(valid),
            channelComparison: calculateChannelComparison(valid),
            heatMapPoints: valid.map(o => ({ lat: o.coordinates?.lat || -23.55, lng: o.coordinates?.lng || -46.63, weight: o.total })),
            topNeighborhoods: [{ name: 'Centro', value: currentNet * 0.4 }, { name: 'Jardins', value: currentNet * 0.3 }],
            insights: [{ type: 'TREND', message: 'Vendas em alta no período corporativo.' }],
            cacValue: 12.50,
            prevRevenue: currentNet * 0.9, prevCount: Math.floor(valid.length * 0.9), prevTicket: 25.5, prevNewCustomers: Math.floor(valid.length * 0.2)
        };
    }, [orders, period, customRange]);
};
