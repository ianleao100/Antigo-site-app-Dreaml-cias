
import { Order } from '../../types';

export const POINT_VALUE = 0.05; // R$ 0,05 por ponto

// STORE LOCATION (Mock Central Point - Praça da Sé, SP)
const STORE_COORDS = { lat: -23.550520, lng: -46.633308 };

export const roundFinance = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2
  }).format(value);
};

/**
 * Máscara RTL: Digitar '5' resulta em '0,05'.
 * O componente deve passar o valor sem o prefixo R$ se desejar placeholder limpo.
 */
export const maskCurrency = (value: string | number): string => {
  let digits = "";
  if (typeof value === 'number') {
    digits = Math.round(value * 100).toString();
  } else {
    digits = value.replace(/\D/g, "");
  }

  if (!digits || digits === "0") return "";
  
  const numberValue = parseInt(digits, 10) / 100;
  return formatCurrency(numberValue);
};

export const parseCurrencyToNumber = (value: string): number => {
  if (!value) return 0;
  const digits = value.replace(/\D/g, "");
  if (!digits) return 0;
  return roundFinance(parseInt(digits, 10) / 100);
};

export const calculateProductFinancials = (
    price: number,
    costPrice: number,
    packagingFee: number,
    laborCostPercent: number,
    cardFeePercent: number,
    discount: number,
    discountType: 'FIXED' | 'PERCENT'
) => {
    const basePrice = price || 0;
    const isPercent = discountType === 'PERCENT';
    const discountAmount = isPercent ? (basePrice * discount / 100) : discount;
    const finalPrice = Math.max(0, basePrice - discountAmount);
    const laborAmount = finalPrice * (laborCostPercent / 100);
    const cardFeeAmount = finalPrice * (cardFeePercent / 100);
    const totalFixed = (costPrice || 0) + (packagingFee || 0);
    const totalVariable = laborAmount + cardFeeAmount;
    const totalCost = totalFixed + totalVariable;
    const netProfit = finalPrice - totalCost;
    const margin = finalPrice > 0 ? (netProfit / finalPrice) * 100 : 0;

    return { 
        finalPrice, totalCost, netProfit, margin, discountAmount, 
        costProduct: costPrice || 0, costPackaging: packagingFee || 0,
        laborAmount, cardFeeAmount 
    };
};

export const calculatePointsDiscount = (points: number): number => {
    return roundFinance(points * POINT_VALUE);
};

export const maskPhone = (value: string): string => {
  if (!value) return "";
  let v = value.replace(/\D/g, "");
  v = v.substring(0, 11);
  if (v.length > 2) v = v.replace(/^(\d{2})(\d)/g, "($1) $2");
  if (v.length > 9) v = v.replace(/(\d)(\d{4})$/, "$1-$2");
  return v;
};

export const maskDate = (value: string): string => {
  if (!value) return "";
  let v = value.replace(/\D/g, "");
  if (v.length > 2) v = v.replace(/^(\d{2})(\d)/g, "$1/$2");
  if (v.length > 5) v = v.replace(/^(\d{2})\/(\d{2})(\d)/g, "$1/$2/$3");
  return v.substring(0, 10);
};

export const isTodayBirthday = (dateString?: string): boolean => {
  if (!dateString || dateString.length < 5) return false;
  const today = new Date();
  const [day, month] = dateString.split('/');
  return parseInt(day) === today.getDate() && parseInt(month) === (today.getMonth() + 1);
};

export const calculateFee = (subtotal: number, value: number, type: 'BRL' | 'PERCENT'): number => {
  const result = type === 'PERCENT' ? (subtotal * (value / 100)) : value;
  return roundFinance(result);
};

export const calculateFinalTotal = (
  subtotal: number, serviceFee: number, coverCharge: number, discount: number
): number => {
  const total = subtotal + serviceFee + coverCharge - discount;
  return roundFinance(Math.max(0, total));
};

export const calculateProportional = (totalTaxValue: number, totalSubtotal: number, partSubtotal: number): number => {
  if (totalSubtotal <= 0) return 0;
  return roundFinance(totalTaxValue * (partSubtotal / totalSubtotal));
};

export const isEffectivelyPaid = (balance: number): boolean => balance >= -0.01;

export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
};

export const optimizeRoute = (orders: any[]): any[] => {
    if (orders.length <= 1) return orders;
    const route = [];
    let currentPos = STORE_COORDS;
    const pool = [...orders];
    while (pool.length > 0) {
        let nearestIndex = -1;
        let minDistance = Infinity;
        for (let i = 0; i < pool.length; i++) {
            const dist = calculateDistance(currentPos.lat, currentPos.lng, pool[i].coordinates?.lat || STORE_COORDS.lat, pool[i].coordinates?.lng || STORE_COORDS.lng);
            if (dist < minDistance) { minDistance = dist; nearestIndex = i; }
        }
        if (nearestIndex !== -1) {
            route.push(pool[nearestIndex]);
            if (pool[nearestIndex].coordinates) currentPos = pool[nearestIndex].coordinates;
            pool.splice(nearestIndex, 1);
        } else break;
    }
    return route;
};
