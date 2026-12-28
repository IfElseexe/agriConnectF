export type Role = 'farmer' | 'buyer' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
  phone: string | null;
  state: string | null;
  address: string | null;
  createdAt: string;
}

export interface ManagedUser extends Omit<User, 'address'> {
  status: 'active' | 'suspended';
}

export type ProductStatus = 'pending' | 'approved' | 'rejected' | 'flagged';

export interface Product {
  id: string;
  farmerId: string;
  name: string;
  category: string;
  variety: string | null;
  description: string | null;
  quantity: number;
  unit: string;
  price: number;
  location: string | null;
  harvestStart: string | null;
  harvestEnd: string | null;
  storage: string | null;
  certifications: string[];
  imageId: string | null;
  status: ProductStatus;
  createdAt: string;
  // Present wherever products of several farmers are listed
  farmerName?: string;
  farmerState?: string | null;
}

export interface ProductOptions {
  categories: string[];
  units: string[];
  certifications: string[];
  states: string[];
}

export interface PriceGuide {
  category: string;
  unit: string;
  listings: number;
  lowest: number;
  average: number;
  highest: number;
}

export interface CartItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  imageId: string | null;
  location: string | null;
  farmerId: string;
  farmerName: string;
  quantity: number;
  available: number;
}

export type OrderStatus = 'pending' | 'accepted' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  number: number;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  farmerName: string;
  status: OrderStatus;
  total: number;
  phone: string;
  state: string;
  address: string;
  note: string | null;
  createdAt: string;
  items: { productId: string | null; name: string; unit: string; imageId: string | null; price: number; quantity: number }[];
  events: { status: OrderStatus; createdAt: string }[];
  dispute: { reason: string; resolution: string | null; createdAt: string; resolvedAt: string | null } | null;
}

export interface Chat {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerRole: Role;
  lastMessage: string | null;
  /** Whether I wrote the last message, and whether it was read. */
  lastMine: boolean | null;
  lastRead: boolean | null;
  unread: number;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface ChatUpdates {
  messages: Message[];
  /** When I sent the last message the other person has read. */
  readTo: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'all' | 'farmer' | 'buyer';
  createdAt: string;
}

export interface Stats {
  orders: { pending: number; inProgress: number; delivered: number; value: number };
  months: { month: string; value: number }[];
  products?: { total: number; pending: number; approved: number; soldOut: number };
  users?: { farmers: number; buyers: number };
  disputes?: { open: number };
}
