
import { useState, useEffect, useCallback } from 'react';
import { Order, OrderStatus } from '../../types';
import { orderService } from '../../services/storage/orderService';
import { useCustomerLoyalty } from '../useCustomerLoyalty';

export const useOrderManager = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { creditPoints, handleOrderCancellation } = useCustomerLoyalty();

    const loadOrders = useCallback(() => {
        setIsLoading(true);
        // Simulating async delay for better UX feel or future API integration
        setTimeout(() => {
            const loaded = orderService.loadOrders();
            setOrders(loaded.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
            setIsLoading(false);
        }, 600);
    }, []);

    useEffect(() => {
        loadOrders();
        const handleUpdate = () => loadOrders();
        window.addEventListener('storage-update', handleUpdate);
        window.addEventListener('storage', handleUpdate);
        return () => {
            window.removeEventListener('storage-update', handleUpdate);
            window.removeEventListener('storage', handleUpdate);
        };
    }, [loadOrders]);

    const updateOrderStatus = useCallback((order: Order, newStatus: OrderStatus, extraData?: Partial<Order>) => {
        const now = new Date();
        const updates: Partial<Order> = { ...extraData, status: newStatus };
        const grossTotal = (order.subtotal || order.total) + (order.deliveryFee || 0);

        if (newStatus === OrderStatus.PREPARING) updates.preparedAt = now;
        if (newStatus === OrderStatus.DISPATCHED) updates.dispatchedAt = now;
        
        if (newStatus === OrderStatus.DELIVERED) {
            updates.deliveredAt = now;
            if (order.customerWhatsapp) {
                creditPoints(order.customerWhatsapp, grossTotal);
                updates.pointsEarned = Math.floor(grossTotal);
            }
        }

        if (newStatus === OrderStatus.CANCELLED) {
            if (order.customerWhatsapp) {
                const wasDelivered = order.status === OrderStatus.DELIVERED;
                const pointsUsed = order.pointsUsed || 0;
                const pointsEarned = order.pointsEarned || Math.floor(grossTotal);
                handleOrderCancellation(order.customerWhatsapp, pointsEarned, pointsUsed, wasDelivered);
            }
        }

        const updatedOrder = { ...order, ...updates };
        setOrders(prev => prev.map(o => o.id === order.id ? updatedOrder : o));
        orderService.updateOrder(updatedOrder);
    }, [creditPoints, handleOrderCancellation]);

    return {
        orders,
        setOrders,
        loadOrders,
        updateOrderStatus,
        isLoading
    };
};
