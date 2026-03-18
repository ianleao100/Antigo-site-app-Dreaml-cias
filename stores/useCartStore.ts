
import { create } from 'zustand';
import { CartItem } from '../types';
import { roundFinance, calculateFinalTotal, calculatePointsDiscount } from '../shared/utils/mathEngine';

interface CartState {
  cart: CartItem[];
  deliveryFee: number;
  discount: number;
  pointsToUse: number;
  subtotal: () => number;
  itemsCount: () => number;
  pointsDiscountValue: () => number;
  total: () => number;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  setCart: (cart: CartItem[]) => void;
  setDeliveryFee: (fee: number) => void;
  setDiscount: (discount: number) => void;
  setPointsToUse: (points: number) => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: [],
  deliveryFee: 0,
  discount: 0,
  pointsToUse: 0,
  subtotal: () => roundFinance(get().cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)),
  itemsCount: () => get().cart.reduce((sum, item) => sum + item.quantity, 0),
  pointsDiscountValue: () => calculatePointsDiscount(get().pointsToUse),
  total: () => {
    const s = get();
    return calculateFinalTotal(s.subtotal(), 0, 0, s.discount + s.pointsDiscountValue()) + s.deliveryFee;
  },
  addToCart: (item) => set((state) => {
    const idx = state.cart.findIndex(i => i.id === item.id && JSON.stringify(i.selectedExtras) === JSON.stringify(item.selectedExtras));
    let newCart = [...state.cart];
    if (idx > -1) newCart[idx].quantity += item.quantity;
    else newCart.push(item);
    return { cart: newCart };
  }),
  removeFromCart: (id) => set((state) => ({ cart: state.cart.filter(i => i.id !== id) })),
  updateQuantity: (id, delta) => set((state) => ({
    cart: state.cart.map(i => i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i).filter(i => i.quantity > 0)
  })),
  clearCart: () => set({ cart: [], pointsToUse: 0, discount: 0 }),
  setCart: (cart) => set({ cart }),
  setDeliveryFee: (deliveryFee) => set({ deliveryFee }),
  setDiscount: (discount) => set({ discount }),
  setPointsToUse: (pointsToUse) => set({ pointsToUse }),
}));
