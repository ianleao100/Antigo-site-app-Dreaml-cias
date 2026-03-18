
import { useState, useCallback, useEffect } from 'react';
import { CustomerProfile } from '../types';
import { customerService } from '../services/storage/customerService';
import { MOCK_CUSTOMERS } from '../constants';

export const useCustomerLoyalty = () => {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(() => {
      setIsLoading(true);
      setTimeout(() => {
          const stored = customerService.loadCustomers();
          setCustomers(stored.length === 0 ? MOCK_CUSTOMERS : stored);
          setIsLoading(false);
      }, 500);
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
      const currentCustomers = customerService.loadCustomers();
      const newState = currentCustomers.map(c => c.whatsapp === whatsapp ? { ...c, points: Math.max(0, c.points - pointsToDebit) } : c);
      customerService.saveCustomers(newState);
  }, []);

  const creditPoints = useCallback((whatsapp: string, pointsToAdd: number) => {
      if (!whatsapp || pointsToAdd <= 0) return;
      const currentCustomers = customerService.loadCustomers();
      const newState = currentCustomers.map(c => c.whatsapp === whatsapp ? { ...c, points: c.points + Math.floor(pointsToAdd) } : c);
      customerService.saveCustomers(newState);
  }, []);

  const handleOrderCancellation = useCallback((whatsapp: string, pointsEarnedInOrder: number, pointsUsedInOrder: number, wasDelivered: boolean) => {
      if (!whatsapp) return;
      const currentCustomers = customerService.loadCustomers();
      const newState = currentCustomers.map(c => {
          if (c.whatsapp === whatsapp) {
              let newPoints = c.points;
              if (pointsUsedInOrder > 0) newPoints += pointsUsedInOrder;
              if (wasDelivered && pointsEarnedInOrder > 0) newPoints = Math.max(0, newPoints - pointsEarnedInOrder);
              return { ...c, points: newPoints };
          }
          return c;
      });
      customerService.saveCustomers(newState);
  }, []);

  const updateCustomerStats = useCallback((name: string, whatsapp: string, amount: number) => {
      if (!name && !whatsapp) return;
      const prev = customerService.loadCustomers();
      const existingIdx = prev.findIndex(c => (whatsapp && c.whatsapp === whatsapp) || (!whatsapp && c.name.toLowerCase() === name.toLowerCase()));
      let newState;
      if (existingIdx > -1) {
          newState = [...prev];
          newState[existingIdx] = { ...newState[existingIdx], name: name || newState[existingIdx].name, whatsapp: whatsapp || newState[existingIdx].whatsapp, totalSpent: newState[existingIdx].totalSpent + amount, lastOrderAt: new Date(), orderCount: newState[existingIdx].orderCount + 1 };
      } else {
          const newCustomer: CustomerProfile = { id: Math.random().toString(36).substr(2, 9), name: name || 'Cliente Avulso', whatsapp: whatsapp || '', points: 0, totalSpent: amount, lastOrderAt: new Date(), orderCount: 1, addresses: [] };
          newState = [newCustomer, ...prev];
      }
      customerService.saveCustomers(newState);
  }, []);

  const addCustomer = useCallback((customerData: any) => {
      const prev = customerService.loadCustomers();
      const newCustomer: CustomerProfile = { id: Math.random().toString(36).substr(2, 9), ...customerData, totalSpent: 0, lastOrderAt: new Date(), orderCount: 0 };
      customerService.saveCustomers([newCustomer, ...prev]);
  }, []);

  const editCustomer = useCallback((updatedCustomer: CustomerProfile) => { customerService.updateCustomer(updatedCustomer); }, []);
  const removeCustomer = useCallback((customerId: string) => { customerService.deleteCustomer(customerId); }, []);

  return { customers, isLoading, debitPoints, creditPoints, handleOrderCancellation, updateCustomerStats, addCustomer, editCustomer, removeCustomer };
};
