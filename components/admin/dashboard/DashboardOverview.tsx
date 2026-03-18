
import React from 'react';
import { KeyMetricsGrid } from './KeyMetricsGrid';
import { TrendChart } from './TrendChart';
import { GeoMapSection } from './GeoMapSection';

interface DashboardOverviewProps {
    analytics: any; // Tipagem do retorno do hook useAdminAnalytics
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ analytics }) => {
    const { 
        totalRevenue, totalCount, avgTicket, 
        trendData, topNeighborhoods, heatMapPoints 
    } = analytics;

    return (
        <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
            {/* KPI CARDS */}
            <KeyMetricsGrid 
                totalRevenue={totalRevenue} 
                totalCount={totalCount} 
                avgTicket={avgTicket} 
            />

            {/* REVENUE TREND & FORECAST CHART */}
            <TrendChart 
                data={trendData} 
                periodLabel="Período"
                summary={{ 
                    sales: totalRevenue, 
                    orders: totalCount, 
                    ticket: avgTicket, 
                    newCustomers: 0,
                    sales_prev: 0, 
                    orders_prev: 0, 
                    ticket_prev: 0, 
                    newCustomers_prev: 0
                }}
            />

            {/* GEO INTELLIGENCE */}
            <GeoMapSection 
                points={heatMapPoints} 
                topNeighborhoods={topNeighborhoods} 
            />
        </div>
    );
};
