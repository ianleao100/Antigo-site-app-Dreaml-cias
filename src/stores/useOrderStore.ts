
import { create } from 'zustand';
import { Order, TableSession } from '../types';
import { orderService } from '../services/storage/orderService';

interface OrderState {
  orders: Order[];
  tableSessions: Record<string, TableSession>;
  
  loadOrders: () => void;
  setOrders: (orders: Order[]) => void;
  
  loadTableSessions: () => void;
  setTableSessions: (sessions: Record<string, TableSession>) => void;
  updateTableSession: (tableId: string, session: TableSession) => void;
  closeTableSession: (tableId: string) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  tableSessions: {},

  loadOrders: () => {
    const loaded = orderService.loadOrders();
    set({ orders: loaded });
  },
  setOrders: (orders) => set({ orders }),

  loadTableSessions: () => {
    const loaded = orderService.loadActiveOrders();
    set({ tableSessions: loaded });
  },
  setTableSessions: (tableSessions) => {
      set({ tableSessions });
      orderService.saveActiveOrders(tableSessions);
  },
  updateTableSession: (tableId, session) => set((state) => {
      const next = { ...state.tableSessions, [tableId]: session };
      orderService.saveActiveOrders(next);
      return { tableSessions: next };
  }),
  closeTableSession: (tableId) => set((state) => {
      const next = { ...state.tableSessions };
      delete next[tableId];
      orderService.saveActiveOrders(next);
      return { tableSessions: next };
  })
}));
