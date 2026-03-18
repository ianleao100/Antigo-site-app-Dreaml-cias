
import { useCartStore } from '../../stores/useCartStore';

export const useCartLogic = () => {
    const cartStore = useCartStore();

    return {
        cart: cartStore.cart,
        setCart: cartStore.setCart,
        addToCart: cartStore.addToCart,
        removeFromCart: cartStore.removeFromCart,
        updateQuantity: cartStore.updateQuantity,
        clearCart: cartStore.clearCart,
        setDeliveryFee: cartStore.setDeliveryFee,
        setDiscount: cartStore.setDiscount,
        setPointsToUse: cartStore.setPointsToUse,
        subtotal: cartStore.subtotal(),
        deliveryFee: cartStore.deliveryFee,
        discount: cartStore.discount,
        pointsToUse: cartStore.pointsToUse,
        pointsDiscountValue: cartStore.pointsDiscountValue(),
        total: cartStore.total(),
        itemsCount: cartStore.itemsCount()
    };
};
