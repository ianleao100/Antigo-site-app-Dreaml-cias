
import { useCartStore } from '../../stores/useCartStore';

export const useCartLogic = () => {
    const cartStore = useCartStore();

    return {
        // State Access
        cart: cartStore.cart,
        setCart: cartStore.setCart,
        
        // Actions
        addToCart: cartStore.addToCart,
        removeFromCart: cartStore.removeFromCart,
        updateQuantity: cartStore.updateQuantity,
        clearCart: cartStore.clearCart,
        
        // Context Setters
        setDeliveryFee: cartStore.setDeliveryFee,
        setDiscount: cartStore.setDiscount,
        setPointsToUse: cartStore.setPointsToUse,
        
        // Computed
        subtotal: cartStore.subtotal(),
        deliveryFee: cartStore.deliveryFee,
        discount: cartStore.discount,
        pointsToUse: cartStore.pointsToUse,
        pointsDiscountValue: cartStore.pointsDiscountValue(),
        total: cartStore.total(),
        itemsCount: cartStore.itemsCount()
    };
};
