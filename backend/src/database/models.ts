import { Country } from '../common/enums/country.enum';
import { OrderStatus } from '../common/enums/order-status.enum';
import { Role } from '../common/enums/role.enum';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  country?: Country;
}

export interface MenuItemRecord {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  priceCents: number;
}

export interface RestaurantRecord {
  id: string;
  name: string;
  country: Country;
  description: string;
  menuItems: MenuItemRecord[];
}

export interface CartLineRecord {
  menuItemId: string;
  quantity: number;
}

export interface OrderLineRecord {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface OrderRecord {
  id: string;
  userId: string;
  country: Country;
  status: OrderStatus;
  items: OrderLineRecord[];
  totalCents: number;
  paymentMethodId: string;
  createdAt: string;
}

export interface PaymentMethodRecord {
  id: string;
  userId: string;
  label: string;
  last4: string;
  brand: string;
}
