
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Search, Filter, Users, Split, Bike, ChefHat } from 'lucide-react';
import { Order, OrderStatus, RiderProfile } from '../../../types';
import { storageService } from '../../../services/storageService';
import { useOrderTimer } from '../../../hooks/useOrderTimer';
import { BaseModal } from '../../ui/BaseModal';
import { optimizeRoute } from '../../../shared/utils/mathEngine';
import { useOrderManager } from '../../../hooks/core/useOrderManager';
import { OrderMetrics } from '../../admin/orders/OrderMetrics';
import { OrderDetailsModal } from '../../admin/orders/OrderDetailsModal';
import { KitchenOrderList } from './KitchenOrderList';

const BAG_LIMIT = 6;

interface KitchenManagerProps { mode: 'KITCHEN' | 'DELIVERY'; }

export const KitchenManager: React.FC<KitchenManagerProps> = ({ mode }) => {
  const { orders, updateOrderStatus, isLoading } = useOrderManager();
  const [drivers, setDrivers] = useState<RiderProfile[]>([]);
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  
  const { getElapsedTimeInMinutes } = useOrderTimer();
  const prevOrdersRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [confirmModal, setConfirmModal] = useState<{isOpen: boolean; type: 'REJECT' | 'CANCEL'; order: Order | null;}>({ isOpen: false, type: 'REJECT', order: null });

  useEffect(() => {
      audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      const load = () => setDrivers(storageService.loadDrivers());
      load();
      const interval = setInterval(load, 5000); 
      return () => clearInterval(interval);
  }, []);

  const shouldShowOrder = useCallback((order: Order) => {
      const isDeliveryFlow = order.origin === 'DELIVERY' || order.isDelivery;
      
      if (mode === 'DELIVERY') return isDeliveryFlow;

      // MODE: KITCHEN
      if (isDeliveryFlow && order.status !== OrderStatus.DELIVERED) return false; 
      
      // Filtragem Estrita por Tipo de Item para Cozinha
      // Exibe se tiver PELO MENOS UM item que requer cozinha
      return order.items.some(item => {
          if (['PREPARED', 'PIZZA'].includes(item.type || '')) return true;
          if (item.type === 'DRINK' && item.needsPreparation) return true;
          if (!item.type && item.needsPreparation) return true; // Fallback legado
          return false;
      });
  }, [mode]);

  useEffect(() => {
      const pending = orders.filter(o => o.status === OrderStatus.PENDING && shouldShowOrder(o)).length;
      if (pending > prevOrdersRef.current && audioRef.current) audioRef.current.play().catch(e => console.log("Audio prevented:", e));
      prevOrdersRef.current = pending;
  }, [orders, shouldShowOrder]);

  const driversWithLoad = useMemo(() => drivers.map(d => ({ ...d, activeLoad: orders.filter(o => o.status === OrderStatus.DISPATCHED && o.driverName === d.name && !o.deliveredAt).length })).sort((a, b) => (a.dailyOrdersCount !== b.dailyOrdersCount) ? a.dailyOrdersCount - b.dailyOrdersCount : a.activeLoad - b.activeLoad), [drivers, orders]);

  const handleUpdateStatus = (order: Order, newStatus: OrderStatus) => updateOrderStatus(order, newStatus);

  const handleBulkDispatch = useCallback((driverId: string, driverName: string, activeLoad: number) => {
      const targets = orders.filter(o => selectedOrders.includes(o.id));
      if (activeLoad + targets.length > BAG_LIMIT) { alert(`Limite de bag excedido para ${driverName}.`); return; }
      optimizeRoute(targets).forEach((o, i) => updateOrderStatus(o, OrderStatus.DISPATCHED, { driverName, routeSequence: i + 1 }));
      storageService.incrementDriverCount(driverId, targets.length);
      setIsDriverModalOpen(false); setSelectedOrders([]); setDrivers(storageService.loadDrivers());
  }, [selectedOrders, orders, updateOrderStatus]);

  const handleSmartSplitDispatch = useCallback(() => {
      const targets = orders.filter(o => selectedOrders.includes(o.id));
      if (driversWithLoad.length < 2) return;
      const [dA, dB] = driversWithLoad;
      const mid = Math.ceil(targets.length / 2);
      optimizeRoute(targets.slice(0, mid)).forEach((o, i) => updateOrderStatus(o, OrderStatus.DISPATCHED, { driverName: dA.name, routeSequence: i + 1 }));
      storageService.incrementDriverCount(dA.id, mid);
      optimizeRoute(targets.slice(mid)).forEach((o, i) => updateOrderStatus(o, OrderStatus.DISPATCHED, { driverName: dB.name, routeSequence: i + 1 }));
      storageService.incrementDriverCount(dB.id, targets.length - mid);
      setIsDriverModalOpen(false); setSelectedOrders([]); setDrivers(storageService.loadDrivers());
  }, [selectedOrders, orders, driversWithLoad, updateOrderStatus]);

  const toggleSelection = (id: string) => setSelectedOrders(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  
  const getOrdersForColumn = useCallback((statuses: OrderStatus[]) => {
      return orders.filter(o => {
          if (!shouldShowOrder(o)) return false;
          const statusMatch = statuses.includes(o.status);
          const searchMatch = (o.id.toLowerCase().includes(searchTerm.toLowerCase()) || o.customerName.toLowerCase().includes(searchTerm.toLowerCase()));
          const sectorMatch = sectorFilter === 'ALL' || o.sector === sectorFilter;
          return statusMatch && searchMatch && sectorMatch;
      }).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [orders, searchTerm, sectorFilter, shouldShowOrder]);

  const columns = [
      { id: 'new', label: 'NOVOS', statuses: [OrderStatus.PENDING], color: 'bg-yellow-400' },
      { id: 'prep', label: 'PREPARO', statuses: [OrderStatus.PREPARING], color: 'bg-blue-400' },
      { id: 'dlv', label: mode === 'DELIVERY' ? 'ENTREGA' : 'PRONTO', statuses: [OrderStatus.READY, OrderStatus.DISPATCHED], color: 'bg-purple-400' },
      { id: 'done', label: 'FIM', statuses: [OrderStatus.DELIVERED], color: 'bg-green-500' },
  ];

  return (
    <div className="min-h-screen flex flex-col animate-[fadeIn_0.3s_ease-out] bg-[#f8f6f6] dark:bg-background-dark pb-10">
      <div className="px-4 pt-4 pb-2 grid grid-cols-12 gap-4 items-center shrink-0">
        <div className="col-span-3 flex flex-col justify-center">
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                {mode === 'KITCHEN' ? <ChefHat className="w-8 h-8 text-[#EA2831]" /> : <Bike className="w-8 h-8 text-[#EA2831]" />} {mode === 'KITCHEN' ? 'Cozinha' : 'Delivery'}
            </h1>
            {mode === 'DELIVERY' && <button onClick={() => setIsAuditModalOpen(true)} className="text-slate-500 font-bold text-xs flex items-center gap-1 hover:text-[#EA2831] w-fit mt-1"><Users className="w-3 h-3" /> Auditoria</button>}
        </div>
        <div className="col-span-6 flex justify-center -mt-2"><OrderMetrics orders={orders.filter(shouldShowOrder)} /></div>
        <div className="col-span-3 flex justify-end gap-3">
            {mode === 'DELIVERY' && (<div className="relative"><select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)} className="appearance-none bg-white dark:bg-surface-dark pl-9 pr-8 py-2.5 rounded-xl text-xs font-black border border-gray-200 dark:border-gray-800 text-slate-700 dark:text-white focus:ring-1 focus:ring-[#EA2831] outline-none shadow-sm cursor-pointer hover:bg-gray-50 uppercase tracking-wide"><option value="ALL">Zonas</option><option value="NORTE">Norte</option><option value="SUL">Sul</option><option value="LESTE">Leste</option><option value="OESTE">Oeste</option><option value="CENTRO">Centro</option></select><Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" /></div>)}
            <div className="relative group w-full max-w-[200px]"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#EA2831] w-3.5 h-3.5 transition-colors" /><input type="text" placeholder="BUSCAR..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl text-xs font-black shadow-sm focus:outline-none focus:border-[#EA2831] focus:ring-1 focus:ring-[#EA2831] uppercase" /></div>
        </div>
      </div>
      <div className="flex-1 px-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-full min-h-[600px]">
              {columns.map(col => {
                  const items = getOrdersForColumn(col.statuses);
                  return (
                    <div key={col.id} className="flex flex-col h-full">
                        <div className={`flex items-center gap-3 mb-3 px-2`}><div className={`w-2.5 h-2.5 rounded-full ${col.color} shadow-[0_0_10px_rgba(0,0,0,0.2)]`}></div><h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">{col.label}</h3><span className="ml-auto bg-white dark:bg-surface-dark px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-500 shadow-sm border border-gray-100 dark:border-gray-700">{items.length}</span></div>
                        <KitchenOrderList orders={items} mode={mode} selectedOrders={selectedOrders} onToggleSelection={toggleSelection} getElapsedTime={getElapsedTimeInMinutes} onSelectOrder={setDetailOrder} onUpdateStatus={handleUpdateStatus} onRequestCancel={(o, t) => setConfirmModal({isOpen:true, type:t, order:o})} onDispatchOpen={(o) => { setSelectedOrders([o.id]); setIsDriverModalOpen(true); }} isLoading={isLoading} />
                    </div>
                  );
              })}
          </div>
      </div>
      {detailOrder && <OrderDetailsModal order={detailOrder} onClose={() => setDetailOrder(null)} onNavigate={() => {}} onUpdateStatus={handleUpdateStatus} onDispatch={() => {}} onRequestCancel={() => {}} getElapsedTime={getElapsedTimeInMinutes} />}
      {isDriverModalOpen && <BaseModal onClose={() => setIsDriverModalOpen(false)} className="max-w-xl" title="Logística"><div className="p-6 pt-0 space-y-6"><div className="grid grid-cols-1 gap-3 max-h-[50vh] overflow-y-auto no-scrollbar">{driversWithLoad.map((d) => (<button key={d.id} disabled={d.activeLoad + selectedOrders.length > BAG_LIMIT} onClick={() => handleBulkDispatch(d.id, d.name, d.activeLoad)} className="flex items-center gap-4 p-4 border rounded-2xl transition-all hover:bg-gray-50"><span className="font-black text-sm">{d.name}</span><span className="block text-xs text-slate-500">{d.activeLoad} ativos</span></button>))}</div>{selectedOrders.length > 1 && <button onClick={handleSmartSplitDispatch} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold uppercase text-xs">Dividir Lote</button>}</div></BaseModal>}
      {confirmModal.isOpen && <BaseModal onClose={() => setConfirmModal({...confirmModal, isOpen: false})} className="max-w-md"><div className="p-6 text-center"><h3 className="text-xl font-black mb-6">{confirmModal.type === 'REJECT' ? 'Rejeitar?' : 'Cancelar?'}</h3><div className="flex gap-3"><button onClick={() => setConfirmModal({...confirmModal, isOpen: false})} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold">Voltar</button><button onClick={() => { if(confirmModal.order) handleUpdateStatus(confirmModal.order, OrderStatus.CANCELLED); setConfirmModal({...confirmModal, isOpen: false}); }} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold">Confirmar</button></div></div></BaseModal>}
    </div>
  );
};
