
import { useState, useCallback, useEffect } from 'react';
import { CustomerProfile } from '../types';
import { customerService } from '../services/storage/customerService';
import { MOCK_CUSTOMERS } from '../constants';

export const useCustomerLoyalty = () => {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(() => {
      setIsLoading(true);
      const stored = customerService.loadCustomers();
      setCustomers(stored.length === 0 ? MOCK_CUSTOMERS : stored);
      setIsLoading(false);
  }, []);

  useEffect(() => {
      loadData();
      const handleUpdate = () => loadData();
      window.addEventListener('storage-update', handleUpdate);
      window.addEventListener('storage', handleUpdate);
      return () => {
          window.removeEventListener('storage-update', handleUpdate);
          window.removeEventListener('storage', handleUpdate);
      };
  }, [loadData]);

  const debitPoints = useCallback((whatsapp: string, pointsToDebit: number) => {
      if (!whatsapp || pointsToDebit <= 0) return;
      const list = customerService.loadCustomers();
      const newState = list.map(c => c.whatsapp === whatsapp ? { ...c, points: Math.max(0, c.points - pointsToDebit) } : c);
      customerService.saveCustomers(newState);
  }, []);

  const creditPoints = useCallback((whatsapp: string, pointsToAdd: number) => {
      if (!whatsapp || pointsToAdd <= 0) return;
      const list = customerService.loadCustomers();
      const newState = list.map(c => c.whatsapp === whatsapp ? { ...c, points: c.points + Math.floor(pointsToAdd) } : c);
      customerService.saveCustomers(newState);
  }, []);

  const handleOrderCancellation = useCallback((whatsapp: string, earned: number, used: number, wasDelivered: boolean) => {
      if (!whatsapp) return;
      const list = customerService.loadCustomers();
      const newState = list.map(c => {
          if (c.whatsapp === whatsapp) {
              let newPoints = c.points + used;
              if (wasDelivered) newPoints = Math.max(0, newPoints - earned);
              return { ...c, points: newPoints };
          }
          return c;
      });
      customerService.saveCustomers(newState);
  }, []);

  const updateCustomerStats = useCallback((name: string, whatsapp: string, amount: number) => {
      if (!name && !whatsapp) return;
      const prev = customerService.loadCustomers();
      const idx = prev.findIndex(c => (whatsapp && c.whatsapp === whatsapp) || (!whatsapp && c.name === name));
      let newState;
      if (idx > -1) {
          newState = [...prev];
          newState[idx] = { ...newState[idx], totalSpent: newState[idx].totalSpent + amount, lastOrderAt: new Date(), orderCount: newState[idx].orderCount + 1 };
      } else {
          newState = [{ id: Math.random().toString(36).substr(2, 9), name: name || 'Cliente', whatsapp: whatsapp || '', points: 0, totalSpent: amount, lastOrderAt: new Date(), orderCount: 1 }, ...prev];
      }
      customerService.saveCustomers(newState);
  }, []);

  return { 
    customers, isLoading, debitPoints, creditPoints, 
    handleOrderCancellation, updateCustomerStats,
    addCustomer: (d: any) => customerService.saveCustomers([{ id: Date.now().toString(), ...d, totalSpent: 0, lastOrderAt: new Date(), orderCount: 0 }, ...customerService.loadCustomers()]),
    editCustomer: (c: CustomerProfile) => customerService.updateCustomer(c),
    removeCustomer: (id: string) => customerService.deleteCustomer(id)
  };
};
