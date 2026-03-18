
import { create } from 'zustand';
import { CartItem } from '../types';
import { roundFinance, calculateFinalTotal, calculatePointsDiscount } from '../shared/utils/mathEngine';

interface CartState {
  cart: CartItem[];
  deliveryFee: number;
  discount: number;
  pointsToUse: number;
  
  // Computed
  subtotal: () => number;
  itemsCount: () => number;
  pointsDiscountValue: () => number;
  total: () => number;

  // Actions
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

  addToCart: (itemToAdd) => set((state) => {
    const existingIdx = state.cart.findIndex(item => 
        item.id === itemToAdd.id && 
        JSON.stringify(item.selectedExtras) === JSON.stringify(itemToAdd.selectedExtras) &&
        item.notes === itemToAdd.notes
    );
    let newCart = [...state.cart];
    if (existingIdx > -1) {
        newCart[existingIdx] = { 
            ...newCart[existingIdx], 
            quantity: newCart[existingIdx].quantity + itemToAdd.quantity 
        };
    } else {
        newCart.push(itemToAdd);
    }
    return { cart: newCart };
  }),

  removeFromCart: (id) => set((state) => ({ cart: state.cart.filter(i => i.id !== id) })),
  
  updateQuantity: (id, delta) => set((state) => ({
    cart: state.cart.map(item => {
        if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
    }).filter(i => i.quantity > 0)
  })),

  clearCart: () => set({ cart: [], pointsToUse: 0, discount: 0 }),
  setCart: (cart) => set({ cart }),
  setDeliveryFee: (deliveryFee) => set({ deliveryFee }),
  setDiscount: (discount) => set({ discount }),
  setPointsToUse: (pointsToUse) => set({ pointsToUse }),
}));
