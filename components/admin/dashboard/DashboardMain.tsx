
import React, { useState } from 'react';
import { useAdminAnalytics } from '../../../hooks/core/useAdminAnalytics';
import { DashboardTab } from './DashboardTabs';
import { DashboardHeader } from './DashboardHeader';
import { FinanceiroTab } from './tabs/FinanceiroTab';
import { ClientesTab } from './tabs/ClientesTab';
import { OperacionalTab } from './tabs/OperacionalTab';
import { PedidosTab } from './tabs/PedidosTab';
import { MarketingTab } from './tabs/MarketingTab';

export const DashboardMain: React.FC = () => {
  const [activeDashboardTab, setActiveDashboardTab] = useState<DashboardTab>('VENDAS');
  const [dateFilter, setDateFilter] = useState('Hoje');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const analytics = useAdminAnalytics(dateFilter, dateFilter === 'Customizado' ? customRange : undefined);

  const renderTabContent = () => {
      switch (activeDashboardTab) {
          case 'VENDAS': return <FinanceiroTab dateFilter={dateFilter} customRange={customRange} />;
          case 'OPERACAO': return <OperacionalTab dateFilter={dateFilter} customRange={customRange} />;
          case 'CLIENTES': return <ClientesTab />;
          case 'PEDIDOS': return <PedidosTab dateFilter={dateFilter} customRange={customRange} />;
          case 'MARKETING': return <MarketingTab dateFilter={dateFilter} customRange={customRange} />;
          default: return <FinanceiroTab dateFilter={dateFilter} customRange={customRange} />;
      }
  };

  return (
    <div className="w-[90%] mx-auto space-y-6 pb-16">
        <DashboardHeader 
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            customRange={customRange}
            setCustomRange={setCustomRange}
            activeTab={activeDashboardTab}
            setActiveTab={setActiveDashboardTab}
        />
        <div key={activeDashboardTab} className="animate-[fadeIn_0.4s_ease-out]">
            {renderTabContent()}
        </div>
    </div>
  );
};
