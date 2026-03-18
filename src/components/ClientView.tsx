
import React, { useState, useEffect } from 'react';
import { Product, CartItem, OrderStatus, Order, Review, ClientViewMode } from '../types';
import { storageService } from '../services/storageService'; 
import { menuService } from '../services/storage/menuService';
import { useCartStore } from '../stores/useCartStore';
import { useUserStore } from '../stores/useUserStore';
import { useCartLogic } from '../hooks/core/useCartLogic';

import { ClientProfile } from './client/ClientProfile';
import { ClientCheckout } from './client/ClientCheckout';
import { ClientOrderHistory } from './client/ClientOrderHistory';
import { ClientReviews } from './client/ClientReviews';
import { ClientMenu } from './client/ClientMenu';
import { OrderTracking } from './client/OrderTracking';

interface ClientViewProps {
  onBack: () => void;
}

export const ClientView: React.FC<ClientViewProps> = ({ onBack }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [viewMode, setViewMode] = useState<ClientViewMode>('MENU');
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  
  // Zustand Stores
  const { cart, setCart, addToCart, clearCart } = useCartStore();
  const { userProfile, setUserProfile, savedAddresses, setSavedAddresses, savedCards, setSavedCards } = useUserStore();
  const cartLogic = useCartLogic(); // Wrapper para compatibilidade com Checkout

  useEffect(() => {
      const loadData = () => setProducts(storageService.getProducts());
      loadData();
      const handleStorageChange = () => loadData();
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const [myOrders, setMyOrders] = useState<Order[]>([
     {
        id: 'ORD-HIST-001',
        customerName: userProfile.fullName,
        items: [{ id:'1', name:'Item Mock', price: 10, description:'', category:'', imageUrl:'', quantity: 2 }],
        subtotal: 20.00,
        deliveryFee: 5.00,
        discount: 0,
        total: 25.00,
        status: OrderStatus.DELIVERED,
        timestamp: new Date(Date.now() - 86400000),
        address: 'Rua das Flores, 123 - Jardim',
        paymentMethod: 'Cartão de Crédito •••• 4455'
     }
  ]);

  const [reviews] = useState<Review[]>([
      { id: '1', userName: 'Mariana Silva', userImage: 'https://i.pravatar.cc/150?u=mariana', rating: 5, date: 'Há 2 horas', comment: 'O lanche estava delicioso.', hasPhoto: true }
  ]);

  const handleCheckoutComplete = (newOrder: Order) => {
      menuService.decrementStock(newOrder.items);
      const completeOrder: Order = {
          ...newOrder,
          code: Math.floor(100000 + Math.random() * 900000).toString(),
          subtotal: newOrder.total - 5.00 + (newOrder.discount || 0),
          deliveryFee: 5.00,
          paymentMethod: 'Cartão de Crédito'
      };
      setMyOrders(prev => [completeOrder, ...prev]);
      clearCart();
      setActiveTrackingOrder(completeOrder);
      setViewMode('ORDER_TRACKING');
  };

  const handleRepeatOrder = (order: Order) => {
      order.items.forEach(item => addToCart(item));
      setViewMode('CART');
  };

  if (viewMode === 'ORDER_TRACKING' && activeTrackingOrder) {
      return <OrderTracking order={activeTrackingOrder} onClose={() => setViewMode('MENU')} />;
  }

  if (viewMode === 'PROFILE') {
    return (
        <ClientProfile 
            onBack={() => setViewMode('MENU')}
            userProfile={userProfile} setUserProfile={setUserProfile}
            savedAddresses={savedAddresses} setSavedAddresses={setSavedAddresses}
            savedCards={savedCards} setSavedCards={setSavedCards}
        />
    );
  }

  if (viewMode === 'CART' || viewMode === 'CHECKOUT_DELIVERY' || viewMode === 'CHECKOUT_PAYMENT') {
      return (
          <ClientCheckout 
              viewMode={viewMode}
              setViewMode={setViewMode}
              cartLogic={cartLogic}
              userProfile={userProfile}
              savedAddresses={savedAddresses}
              setSavedAddresses={setSavedAddresses}
              onCheckoutComplete={handleCheckoutComplete}
          />
      );
  }

  if (viewMode === 'ORDERS') {
    return <ClientOrderHistory onBack={() => setViewMode('MENU')} myOrders={myOrders} onRepeatOrder={handleRepeatOrder} onTrackOrder={(o) => { setActiveTrackingOrder(o); setViewMode('ORDER_TRACKING'); }} />;
  }

  if (viewMode === 'REVIEWS') {
    return <ClientReviews onBack={() => setViewMode('MENU')} reviews={reviews} />;
  }

  return (
    <ClientMenu 
        products={products}
        userProfile={userProfile}
        cart={cart}
        onAddToCart={addToCart}
        onNavigate={setViewMode}
        onBack={onBack}
    />
  );
};
