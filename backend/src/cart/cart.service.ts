import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { canAccessCountry } from '../common/utils/access.util';
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { DatabaseService } from '../database/database.service';
import { CartLineRecord } from '../database/models';

@Injectable()
export class CartService {
  constructor(private readonly db: DatabaseService) {}

  getCart(user: UserPayload) {
    const lines = this.db.carts.get(user.sub) ?? [];
    return {
      userId: user.sub,
      items: lines.map((line) => this.enrichLine(line)),
      totalCents: this.cartTotal(lines),
    };
  }

  addItem(user: UserPayload, menuItemId: string, quantity: number) {
    const found = this.db.findMenuItem(menuItemId);
    if (!found) {
      throw new NotFoundException('Menu item not found');
    }
    if (!canAccessCountry(user, found.restaurant.country)) {
      throw new ForbiddenException(
        'You cannot order from restaurants outside your country',
      );
    }

    const cart = this.db.carts.get(user.sub) ?? [];
    const existing = cart.find((l) => l.menuItemId === menuItemId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ menuItemId, quantity });
    }
    this.db.carts.set(user.sub, cart);
    return this.getCart(user);
  }

  updateItem(user: UserPayload, menuItemId: string, quantity: number) {
    const cart = this.db.carts.get(user.sub) ?? [];
    const line = cart.find((l) => l.menuItemId === menuItemId);
    if (!line) {
      throw new NotFoundException('Cart item not found');
    }
    line.quantity = quantity;
    this.db.carts.set(user.sub, cart);
    return this.getCart(user);
  }

  removeItem(user: UserPayload, menuItemId: string) {
    const cart = this.db.carts.get(user.sub) ?? [];
    const next = cart.filter((l) => l.menuItemId !== menuItemId);
    if (next.length === cart.length) {
      throw new NotFoundException('Cart item not found');
    }
    this.db.carts.set(user.sub, next);
    return this.getCart(user);
  }

  clearCart(userId: string): void {
    this.db.carts.set(userId, []);
  }

  private enrichLine(line: CartLineRecord) {
    const found = this.db.findMenuItem(line.menuItemId);
    if (!found) {
      throw new BadRequestException(`Invalid menu item ${line.menuItemId}`);
    }
    return {
      menuItemId: line.menuItemId,
      name: found.item.name,
      restaurantId: found.restaurant.id,
      restaurantName: found.restaurant.name,
      country: found.restaurant.country,
      quantity: line.quantity,
      unitPriceCents: found.item.priceCents,
      lineTotalCents: found.item.priceCents * line.quantity,
    };
  }

  private cartTotal(lines: CartLineRecord[]): number {
    return lines.reduce((sum, line) => {
      const found = this.db.findMenuItem(line.menuItemId);
      if (!found) {
        return sum;
      }
      return sum + found.item.priceCents * line.quantity;
    }, 0);
  }
}
