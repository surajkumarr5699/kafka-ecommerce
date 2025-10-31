export interface Product {
  productId: string;
  productName: string;
  price: number;
  description?: string;
  image?: string;
  category?: string;
}

export interface InventoryItem {
  _id: string;
  productId: string;
  productName: string;
  availableQuantity: number;
  reservedQuantity: number;
  totalQuantity: number;
  price: number;
  description?: string;
  image?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderId: string;
  customerId: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export interface CartItem extends OrderItem {
  image?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  token: string;
}

export interface CreateOrderRequest {
  customerId: string;
  customerEmail: string;
  items: OrderItem[];
}

export interface UpdateInventoryRequest {
  productId: string;
  productName: string;
  availableQuantity: number;
  price: number;
  description?: string;
  image?: string;
  category?: string;
}
