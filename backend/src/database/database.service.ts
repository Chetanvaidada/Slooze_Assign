import { Injectable, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Country } from '../common/enums/country.enum';
import { Role } from '../common/enums/role.enum';
import {
  CartLineRecord,
  OrderRecord,
  PaymentMethodRecord,
  RestaurantRecord,
  UserRecord,
} from './models';

const DEMO_PASSWORD = 'password123';

@Injectable()
export class DatabaseService implements OnModuleInit {
  users = new Map<string, UserRecord>();
  usersByEmail = new Map<string, UserRecord>();
  restaurants = new Map<string, RestaurantRecord>();
  carts = new Map<string, CartLineRecord[]>();
  orders = new Map<string, OrderRecord>();
  paymentMethods = new Map<string, PaymentMethodRecord>();

  async onModuleInit(): Promise<void> {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    this.seedUsers(passwordHash);
    this.seedRestaurants();
    this.seedPaymentMethods();
  }

  private seedUsers(passwordHash: string): void {
    const users: Omit<UserRecord, 'id'>[] = [
      {
        email: 'nick.fury@slooze.xyz',
        passwordHash,
        name: 'Nick Fury',
        role: Role.ADMIN,
      },
      {
        email: 'captain.marvel@slooze.xyz',
        passwordHash,
        name: 'Captain Marvel',
        role: Role.MANAGER,
        country: Country.INDIA,
      },
      {
        email: 'captain.america@slooze.xyz',
        passwordHash,
        name: 'Captain America',
        role: Role.MANAGER,
        country: Country.AMERICA,
      },
      {
        email: 'thanos@slooze.xyz',
        passwordHash,
        name: 'Thanos',
        role: Role.MEMBER,
        country: Country.INDIA,
      },
      {
        email: 'thor@slooze.xyz',
        passwordHash,
        name: 'Thor',
        role: Role.MEMBER,
        country: Country.INDIA,
      },
      {
        email: 'travis@slooze.xyz',
        passwordHash,
        name: 'Travis',
        role: Role.MEMBER,
        country: Country.AMERICA,
      },
    ];

    users.forEach((user, index) => {
      const id = `user-${index + 1}`;
      const record: UserRecord = { id, ...user };
      this.users.set(id, record);
      this.usersByEmail.set(user.email.toLowerCase(), record);
      this.carts.set(id, []);
    });
  }

  private seedRestaurants(): void {
    const data: RestaurantRecord[] = [
      {
        id: 'rest-india-1',
        name: 'Spice Route',
        country: Country.INDIA,
        description: 'North Indian classics in Bangalore',
        menuItems: [
          {
            id: 'item-india-1',
            restaurantId: 'rest-india-1',
            name: 'Butter Chicken',
            description: 'Creamy tomato curry',
            priceCents: 45000,
          },
          {
            id: 'item-india-2',
            restaurantId: 'rest-india-1',
            name: 'Garlic Naan',
            description: 'Tandoor-baked flatbread',
            priceCents: 8000,
          },
        ],
      },
      {
        id: 'rest-india-2',
        name: 'Mumbai Masala House',
        country: Country.INDIA,
        description: 'Street-food inspired plates',
        menuItems: [
          {
            id: 'item-india-3',
            restaurantId: 'rest-india-2',
            name: 'Pav Bhaji',
            description: 'Spiced vegetable mash with buns',
            priceCents: 22000,
          },
        ],
      },
      {
        id: 'rest-america-1',
        name: 'Liberty Burger Co.',
        country: Country.AMERICA,
        description: 'Classic American burgers in NYC',
        menuItems: [
          {
            id: 'item-america-1',
            restaurantId: 'rest-america-1',
            name: 'Double Liberty Burger',
            description: 'Two patties, cheddar, house sauce',
            priceCents: 1599,
          },
          {
            id: 'item-america-2',
            restaurantId: 'rest-america-1',
            name: 'Crinkle Fries',
            description: 'Salted fries with ketchup',
            priceCents: 499,
          },
        ],
      },
      {
        id: 'rest-america-2',
        name: 'Tex-Mex Cantina',
        country: Country.AMERICA,
        description: 'Southwestern flavors in Austin',
        menuItems: [
          {
            id: 'item-america-3',
            restaurantId: 'rest-america-2',
            name: 'Chicken Burrito Bowl',
            description: 'Rice, beans, salsa, guacamole',
            priceCents: 1299,
          },
        ],
      },
    ];

    data.forEach((restaurant) => this.restaurants.set(restaurant.id, restaurant));
  }

  private seedPaymentMethods(): void {
    const methods: PaymentMethodRecord[] = [
      {
        id: 'pm-1',
        userId: 'user-1',
        label: 'Nick — Corporate Card',
        last4: '4242',
        brand: 'Visa',
      },
      {
        id: 'pm-2',
        userId: 'user-2',
        label: 'Marvel — India Debit',
        last4: '1111',
        brand: 'RuPay',
      },
      {
        id: 'pm-3',
        userId: 'user-3',
        label: 'America — US Credit',
        last4: '9999',
        brand: 'Mastercard',
      },
    ];
    methods.forEach((pm) => this.paymentMethods.set(pm.id, pm));
  }

  findMenuItem(menuItemId: string): {
    item: RestaurantRecord['menuItems'][0];
    restaurant: RestaurantRecord;
  } | null {
    for (const restaurant of this.restaurants.values()) {
      const item = restaurant.menuItems.find((m) => m.id === menuItemId);
      if (item) {
        return { item, restaurant };
      }
    }
    return null;
  }

  nextOrderId(): string {
    return `order-${this.orders.size + 1}`;
  }

  nextPaymentMethodId(): string {
    return `pm-${this.paymentMethods.size + 1}`;
  }
}
