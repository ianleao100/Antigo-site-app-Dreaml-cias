// @ts-nocheck
import { renderHook, act } from '@testing-library/react';
import { useCartLogic } from '../../hooks/core/useCartLogic';
import { useCartStore } from '../../stores/useCartStore';

// Mock Zustand Store
jest.mock('../../stores/useCartStore', () => ({
    useCartStore: jest.fn()
}));

describe('useCartLogic', () => {
    let mockStore: any;

    beforeEach(() => {
        // Mock implementation of the store interface
        mockStore = {
            cart: [],
            addToCart: jest.fn(),
            removeFromCart: jest.fn(),
            updateQuantity: jest.fn(),
            clearCart: jest.fn(),
            subtotal: jest.fn(() => 100),
            total: jest.fn(() => 110),
            itemsCount: jest.fn(() => 2),
            pointsDiscountValue: jest.fn(() => 0),
            deliveryFee: 10,
            discount: 0,
            pointsToUse: 0,
            setDeliveryFee: jest.fn(),
            setDiscount: jest.fn(),
            setPointsToUse: jest.fn()
        };
        (useCartStore as unknown as jest.Mock).mockReturnValue(mockStore);
    });

    test('maps actions to store correctly', () => {
        const { result } = renderHook(() => useCartLogic());
        const dummyItem = { id: '1', name: 'Item', price: 10, quantity: 1 } as any;

        act(() => {
            result.current.addToCart(dummyItem);
        });
        expect(mockStore.addToCart).toHaveBeenCalledWith(dummyItem);

        act(() => {
            result.current.removeFromCart('1');
        });
        expect(mockStore.removeFromCart).toHaveBeenCalledWith('1');

        act(() => {
            result.current.clearCart();
        });
        expect(mockStore.clearCart).toHaveBeenCalled();
    });

    test('exposes computed values from store', () => {
        const { result } = renderHook(() => useCartLogic());
        
        expect(result.current.subtotal).toBe(100);
        expect(result.current.total).toBe(110);
        expect(result.current.itemsCount).toBe(2);
    });

    test('exposes setters for checkout context', () => {
        const { result } = renderHook(() => useCartLogic());

        act(() => {
            result.current.setDeliveryFee(5);
        });
        expect(mockStore.setDeliveryFee).toHaveBeenCalledWith(5);
    });
});