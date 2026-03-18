
import { useState, useCallback, useEffect } from 'react';
import { useCartStore } from '../stores/useCartStore';
import { orderService } from '../services/storage/orderService';

export const useCheckoutPersistence = () => {
  const { cart, setCart } = useCartStore();
  
  // Carrega apenas o cliente do draft localmente, já que o cart está no store global
  const [customerData, setCustomerData] = useState(() => {
    const draft = orderService.loadPosDraft();
    return draft ? draft.customer : { name: '', whatsapp: '' };
  });

  // Inicializa o cart global com o draft se estiver vazio (apenas na montagem)
  useEffect(() => {
      const draft = orderService.loadPosDraft();
      if (draft && draft.cart && draft.cart.length > 0 && cart.length === 0) {
          setCart(draft.cart);
      }
  }, []); // Run once

  // Auto-save rascunho sempre que cart ou cliente mudar
  useEffect(() => {
    orderService.savePosDraft(cart, customerData);
  }, [cart, customerData]);

  const clearCheckout = useCallback(() => {
    setCart([]);
    setCustomerData({ name: '', whatsapp: '' });
  }, [setCart]);

  const updateCustomer = useCallback((updates: Partial<{ name: string; whatsapp: string }>) => {
    setCustomerData(prev => ({ ...prev, ...updates }));
  }, []);

  return {
    cart,
    setCart,
    customerData,
    updateCustomer,
    clearCheckout
  };
};
