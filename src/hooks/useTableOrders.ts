
import { useState, useCallback, useEffect } from 'react';
import { TableConfig, CartItem, Product } from '../types';
import { useOrderStore } from '../stores/useOrderStore';

export const useTableOrders = (initialTables: TableConfig[]) => {
  const [tablesConfig, setTablesConfig] = useState<TableConfig[]>(initialTables);
  const { tableSessions, loadTableSessions, updateTableSession, closeTableSession } = useOrderStore();

  useEffect(() => {
    loadTableSessions();
  }, [loadTableSessions]);

  const calculateItemPrice = useCallback((product: Product, extras: { price: number }[]) => {
    const extrasTotal = extras.reduce((sum, extra) => sum + extra.price, 0);
    return product.price + extrasTotal;
  }, []);

  const isTableOccupied = useCallback((tableId: string) => !!tableSessions[tableId], [tableSessions]);

  const saveSession = useCallback((tableId: string, tableNumber: string, customerName: string, items: CartItem[], customerWhatsapp?: string) => {
    updateTableSession(tableId, {
        tableId,
        tableNumber,
        customerName: customerName || `Mesa ${tableNumber}`,
        customerWhatsapp: customerWhatsapp || '',
        items: [...items],
        openedAt: tableSessions[tableId]?.openedAt || new Date(),
        status: 'OPEN'
    });
  }, [tableSessions, updateTableSession]);

  const transferTableOrder = useCallback((fromId: string, toId: string) => {
      const session = tableSessions[fromId];
      if (!session) return;
      
      const newConfig = tablesConfig.find(t => t.id === toId);
      if (!newConfig) return;

      closeTableSession(fromId);
      updateTableSession(toId, {
        ...session,
        tableId: toId,
        tableNumber: newConfig.number
      });
  }, [tablesConfig, tableSessions, closeTableSession, updateTableSession]);

  const updateTableConfig = useCallback((table: TableConfig) => {
    setTablesConfig(prev => {
      const exists = prev.find(t => t.id === table.id);
      if (exists) return prev.map(t => t.id === table.id ? table : t);
      return [...prev, table];
    });
  }, []);

  const removeTableConfig = useCallback((tableId: string) => {
    setTablesConfig(prev => prev.filter(t => t.id !== tableId));
  }, []);

  return {
    tablesConfig,
    tableSessions,
    isTableOccupied,
    calculateItemPrice,
    saveSession,
    transferTableOrder,
    closeSession: closeTableSession,
    updateTableConfig,
    removeTableConfig
  };
};
