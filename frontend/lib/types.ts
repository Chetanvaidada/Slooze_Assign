export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER';
export type Country = 'INDIA' | 'AMERICA';

export interface User {
  sub: string;
  email: string;
  name: string;
  role: Role;
  country?: Country;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  priceCents: number;
}

export interface Restaurant {
  id: string;
  name: string;
  country: Country;
  description: string;
  menuItems: MenuItem[];
}

export interface CartItem {
  menuItemId: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  country: Country;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  totalCents: number;
}

export interface Order {
  id: string;
  userId: string;
  country: Country;
  status: string;
  items: { menuItemId: string; name: string; quantity: number; unitPriceCents: number }[];
  totalCents: number;
  paymentMethodId: string;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  userId: string;
  label: string;
  last4: string;
  brand: string;
}
