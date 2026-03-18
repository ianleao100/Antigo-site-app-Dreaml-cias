
export enum UserRole {
  CLIENT = 'CLIENT',
  PROFESSIONAL = 'PROFESSIONAL',
  ADMIN = 'ADMIN',
  GUEST = 'GUEST',
  RIDER = 'RIDER'
}

export type TransactionType = 'SALE' | 'WITHDRAWAL' | 'DEPOSIT';
export type AdminTab = 'DASHBOARD' | 'MENU' | 'CRM' | 'REPORTS' | 'HISTORY' | 'FINANCIAL' | 'MARKETING' | 'SETTINGS';
export type ProTab = 'FINANCES' | 'ORDERS' | 'MENU' | 'CUSTOMERS' | 'HISTORY' | 'POS';

export interface RiderProfile {
  id: string;
  name: string;
  status: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  dailyOrdersCount: number;
  vehicleType?: 'MOTO' | 'BIKE' | 'CAR';
}

export interface UserProfile {
  fullName: string;
  whatsapp: string;
  email: string;
  photo: string;
  points: number;
  birthDate?: string;
  observations?: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  sku?: string;
  costPrice?: number;
  packagingFee?: number;
  laborCost?: number;
  cardFee?: number;
  discount?: number;
  discountType?: 'FIXED' | 'PERCENT'; 
  discountExpiry?: string;
}

export interface ProductExtraItem {
  id: string;
  name: string;
  price: number;
  discount?: number;
  discountType?: 'FIXED' | 'PERCENT';
  imageUrl?: string;
  stockControlEnabled?: boolean;
  currentStock?: number;
  minStock?: number;
  available?: boolean;
}

export type ExtraGroupType = 'INGREDIENTS' | 'SPECS' | 'CROSS_SELL' | 'DISPOSABLES';

export interface ProductExtraGroup {
  id: string;
  title: string;
  items: ProductExtraItem[];
  type?: ExtraGroupType;
  required?: boolean;
  min?: number;
  max?: number;
  // Regras de Gratuidade Limitada
  maxFreeItems?: number;
  excessPrice?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  available?: boolean;
  needsPreparation?: boolean;
  prepTime?: number;
  type?: 'PREPARED' | 'READY' | 'INDUSTRIAL' | 'PIZZA' | 'DRINK' | 'COMBO';
  tags?: string[];
  dietaryRestrictions?: string[];
  servingSize?: number;
  weight?: number;
  variants?: ProductVariant[];
  sku?: string;
  costPrice?: number;
  packagingFee?: number;
  laborCost?: number;
  cardFee?: number;
  discount?: number;
  discountType?: 'FIXED' | 'PERCENT';
  discountExpiry?: string;
  stockControlEnabled?: boolean;
  currentStock?: number;
  minStock?: number;
  measureUnit?: 'UN' | 'KG' | 'G' | 'ML' | 'L';
  extraGroups?: ProductExtraGroup[];
  isAnchor?: boolean;
  crossSellText?: string;
}

export interface ProductExtra {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  selectedExtras?: { id: string; name: string; price: number }[];
  selectedVariant?: ProductVariant;
  notes?: string;
  groupSelections?: Record<string, string[]>;
}

export enum OrderStatus {
  PENDING = 'PENDING',       
  CONFIRMED = 'CONFIRMED',   
  PREPARING = 'PREPARING',   
  DISPATCHED = 'DISPATCHED', 
  READY = 'READY',           
  DELIVERED = 'DELIVERED',   
  CANCELLED = 'CANCELLED',   
  SCHEDULED = 'SCHEDULED'    
}

export interface Order {
  id: string;
  customerName: string;
  customerWhatsapp?: string;
  pointsUsed?: number;
  pointsEarned?: number;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  timestamp: Date;
  address: string;
  coordinates?: { lat: number; lng: number };
  sector?: 'NORTE' | 'SUL' | 'LESTE' | 'OESTE' | 'CENTRO';
  routeSequence?: number;
  origin?: 'MESA' | 'DELIVERY' | 'BALCAO';
  code?: string;
  subtotal?: number;
  deliveryFee?: number;
  discount?: number;
  paymentMethod?: string;
  scheduledTime?: string;
  tableNumber?: string;
  driverName?: string;
  isDelivery?: boolean;
  changeFor?: string;
  preparedAt?: Date;
  dispatchedAt?: Date;
  deliveredAt?: Date;
  clientReview?: { rating: number, comment: string };
}

export type ViewState = 'LANDING' | 'CLIENT_MENU' | 'CLIENT_LOGIN' | 'PROFESSIONAL_LOGIN' | 'PROFESSIONAL_DASHBOARD' | 'ADMIN_DASHBOARD' | 'RIDER_DASHBOARD' | 'ADMIN_LOGIN' | 'RIDER_LOGIN';
export type ClientViewMode = 'MENU' | 'CART' | 'CHECKOUT_DELIVERY' | 'CHECKOUT_PAYMENT' | 'ORDERS' | 'PROFILE' | 'REVIEWS' | 'ORDER_TRACKING';

export interface CustomerProfile {
  id: string;
  name: string;
  whatsapp: string;
  points: number;
  totalSpent: number;
  lastOrderAt: Date;
  orderCount: number;
  addresses?: Address[];
  email?: string;
  photo?: string;
  birthDate?: string;
  observations?: string;
}

export interface Address {
  id: string;
  label: string;
  icon: string;
  street: string;
  number: string;
  district: string;
  complement: string;
  reference: string;
  lat: number;
  lng: number;
  cep?: string;
  city?: string;
}

export interface SavedCard {
  id: string;
  type: string;
  last4: string;
  holder: string;
}

export interface Review {
  id: string;
  userName: string;
  userImage: string;
  rating: number;
  date: string;
  comment: string;
  hasPhoto?: boolean;
}

export interface TableConfig {
  id: string;
  number: string;
  description: string;
}

export interface TableSession {
  tableId: string;
  tableNumber: string;
  customerName: string;
  customerWhatsapp?: string;
  items: CartItem[];
  openedAt: Date;
  status: 'OPEN' | 'BILL_REQUESTED' | 'FREE';
}

export type CashierSession = {
  isOpen: boolean;
  openedAt?: Date;
  initialValue: number;
  responsibleName: string;
};

export type PaymentMethodType = 'PIX' | 'CASH' | 'CREDIT' | 'DEBIT';

export interface CashTransaction {
  id: string;
  type: TransactionType;
  methods: { method: PaymentMethodType; amount: number }[];
  total: number;
  receivedAmount?: number;
  changeAmount?: number;
  timestamp: Date;
  description: string;
  responsible: string;
}

export interface CashierHistoryRecord {
  id: string;
  openedAt: Date;
  closedAt: Date;
  responsibleName: string;
  initialValue: number;
  finalSystemValue: number;
  finalRealValue: number;
  difference: number;
  status: 'OK' | 'SHORTAGE' | 'SURPLUS';
  transactions: CashTransaction[];
  summary: {
      sales: number;
      deposits: number;
      withdrawals: number;
      pix: number;
      card: number;
      cash: number;
  };
}
