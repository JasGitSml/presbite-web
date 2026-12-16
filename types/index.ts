export type UserRole = 'user' | 'seller' | 'admin';

export type FoodCategory = 'All' | 'Rice' | 'Noodles' | 'Snacks' | 'Drinks';

export type PaymentMethod = 'QRIS' | 'E-Wallet' | 'Cash at Pickup';

export type OrderStatus = 'Preparing' | 'Ready' | 'Completed';

export interface UserProfile {
  id: string;
  role: UserRole;
  sellerStallId: string | null;
  fullName: string;
  email: string;
  completedOrders: number;
  availableVouchers: number;
  defaultPayment: PaymentMethod;
  notificationsEnabled: boolean;
  favorites: string[]; // stall IDs and/or menu item IDs
  createdAt: string;
}

export interface MenuItem {
  id: string;
  stallId: string;
  name: string;
  price: number;
  category: Exclude<FoodCategory, 'All'>;
  description: string;
  shortTag?: string;
  popular?: boolean;
  prepMinutes: number;
  accentColor: string;
  emoji: string;
  imageUrl?: string | null;
}

export interface StallReview {
  id: string;
  stallId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Stall {
  id: string;
  name: string;
  codePrefix: string; // e.g., 'KS', 'DK'
  isOpen: boolean;
  pickupLabel: string;
  startingFrom: number;
  tagline: string;
  hours: string;
  location: string;
  prepTime: string;
  accentBg: string;
  items: MenuItem[];
  reviews: StallReview[];
}

export interface CartItem {
  id: string; // unique line id (menuItemId + notes hash)
  menuItemId: string;
  stallId: string;
  stallName: string;
  name: string;
  price: number;
  quantity: number;
  notes: string;
  emoji: string;
  imageUrl?: string | null;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes: string;
}

export interface Order {
  id: string;
  userId: string;
  stallId: string;
  stallName: string;
  pickupLocation: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  serviceFee: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SellerMenuItem extends MenuItem {
  isAvailable: boolean;
}

export interface SellerMenuItemInput {
  name: string;
  category: Exclude<FoodCategory, 'All'>;
  price: number;
  description: string;
  prepMinutes: number;
  emoji: string;
  isAvailable: boolean;
  imageUrl?: string | null;
}

export interface SellerOrder {
  id: string;
  orderCode: string | null;
  customerName: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    name: string;
    unitPrice: number;
    quantity: number;
    notes: string;
  }>;
}

export interface SellerDashboardData {
  stall: {
    id: string;
    name: string;
    isOpen: boolean;
    location: string;
  } | null;
  orders: number;
  revenue: number;
  menuItems: number;
  menu: SellerMenuItem[];
  recentOrders: SellerOrder[];
}

export interface Voucher {
  id: string;
  userId: string;
  title: string;
  milestone: number;
  status: 'available' | 'redeemed';
  unlockedAt: string;
}

export type SellerOrderUpdateResult =
  | { success: true; status: OrderStatus; unlockedVoucher: Voucher | null }
  | { success: false; reason: 'not-found' | 'invalid-transition' };

export interface RedemptionRecord {
  id: string;
  userId: string;
  voucherId: string;
  rewardName: string;
  stallId: string;
  stallName: string;
  referenceCode: string;
  completedOrdersAtRedemption: number;
  redeemedAt: string;
}
