export type UserRole = 'CUSTOMER' | 'RETAILER' | 'DELIVERY_PARTNER' | 'ADMIN';

export type OrderStatus =
  | 'NEW'
  | 'ACCEPTED'
  | 'PACKING'
  | 'READY_FOR_PICKUP'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentMethod = 'UPI' | 'CARD' | 'COD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED' | 'FAILED';
export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
  retailerId?: string;
  deliveryPartnerId?: string;
  customerId?: string;
}

export interface Address {
  id: string;
  userId: string;
  label: 'Home' | 'Work' | 'Other';
  street: string;
  landmark?: string;
  area: string;
  city: string;
  pincode: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
}

export interface Customer {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  addresses: Address[];
  defaultAddressId?: string;
  savedStoreIds?: string[];
  status: 'ACTIVE' | 'SUSPENDED';
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export interface Store {
  id: string;
  retailerId: string;
  name: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  area: string;
  city: string;
  pincode: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  openingHours: string; // e.g. "07:00 AM - 10:30 PM"
  gstin?: string;
  bankDetails: {
    accountNumber: string;
    ifsc: string;
    bankName: string;
    accountHolderName: string;
  };
  deliveryRadiusKm: number;
  avgPrepTimeMinutes: number;
  image: string;
  bannerImage?: string;
  status: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  image: string;
  productCount?: number;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  brand: string;
  category: string;
  unit: string; // e.g. "1 kg", "500 g", "1 L", "Pack of 4"
  mrp: number;
  sellingPrice: number;
  stockQuantity: number;
  minStockAlert: number;
  image: string;
  description?: string;
  isActive: boolean;
  stockStatus: StockStatus;
  sku?: string;
  tags?: string[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  unit: string;
  mrp: number;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "LK-100245"
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  storeId: string;
  storeName: string;
  storeAddress: string;
  storePhone: string;
  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  platformFee: number;
  tipAmount?: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  orderStatus: OrderStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  deliveryOtp: string; // 4-digit verification OTP for customer to give driver
  distanceKm: number;
  estimatedDeliveryMinutes: number;
  timeline: OrderTimelineEvent[];
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryPartner {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email: string;
  vehicleType: 'BIKE' | 'SCOOTER' | 'BICYCLE' | 'EV_SCOOTER';
  vehicleNumber: string;
  drivingLicenseNumber?: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'SUSPENDED' | 'REJECTED';
  isOnline: boolean;
  currentLat: number;
  currentLng: number;
  rating: number;
  totalDeliveries: number;
  totalEarnings: number;
  activeOrderId?: string;
  bankDetails: {
    accountNumber: string;
    ifsc: string;
    bankName: string;
    accountHolderName: string;
  };
  createdAt: string;
}

export interface SettlementLedgerEntry {
  id: string;
  orderId: string;
  orderNumber: string;
  date: string;
  customerPaid: number;
  retailerPayable: number;
  platformCommission: number;
  commissionRatePercent: number;
  deliveryPartnerPayable: number;
  platformFeeKept: number;
  netPlatformRevenue: number;
  status: 'PENDING' | 'SETTLED' | 'REFUNDED';
  settledAt?: string;
  storeId?: string;
  storeName?: string;
  grossOrderAmount?: number;
  platformCommissionAmount?: number;
  retailerPayoutAmount?: number;
  settlementStatus?: 'PENDING' | 'SETTLED' | 'REFUNDED';
  settlementBatchId?: string;
  createdAt?: string;
}

export interface PlatformSettings {
  platformCommissionPercent: number; // default 3%
  commissionPercent?: number; // alias
  fixedPlatformFee: number; // default ₹10
  platformFee?: number; // alias
  baseDeliveryFee?: number; // alias
  deliveryFeeSlabs: {
    minKm: number;
    maxKm: number;
    fee: number;
  }[];
  partnerEarningBase: number; // base pay per delivery e.g. ₹20
  partnerEarningPerKm: number; // ₹5 per km
  rankingWeights: {
    availability: number; // 40%
    distance: number; // 25%
    deliverySpeed: number; // 20%
    speed?: number; // alias
    rating: number; // 10%
    price: number; // 5%
  };
}

export interface AppNotification {
  id: string;
  targetRole: UserRole;
  targetId?: string; // userId, storeId, partnerId
  title: string;
  message: string;
  type: 'ORDER' | 'STOCK' | 'SETTLEMENT' | 'SYSTEM' | 'DELIVERY';
  orderId?: string;
  isRead: boolean;
  timestamp: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SmartBasketMatch {
  store: Store;
  availableItemCount: number;
  totalItemCount: number;
  isCompleteMatch: boolean;
  missingItems: string[];
  totalPrice: number;
  mrpTotal: number;
  estimatedDeliveryMinutes: number;
  distanceKm: number;
  score: number;
  matchedProducts: {
    queryName: string;
    product: Product;
  }[];
}
