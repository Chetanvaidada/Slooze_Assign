import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus } from '../common/enums/order-status.enum';
import { Role } from '../common/enums/role.enum';
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { canAccessCountry } from '../common/utils/access.util';
import { CartService } from '../cart/cart.service';
import { DatabaseService } from '../database/database.service';
import { OrderRecord } from '../database/models';

@Injectable()
export class OrdersService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cartService: CartService,
  ) {}

  list(user: UserPayload): OrderRecord[] {
    const orders = [...this.db.orders.values()];
    return orders
      .filter((order) => this.canViewOrder(user, order))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }

  getById(user: UserPayload, orderId: string): OrderRecord {
    const order = this.db.orders.get(orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (!this.canViewOrder(user, order)) {
      throw new ForbiddenException('You cannot access this order');
    }
    return order;
  }

  checkout(user: UserPayload, paymentMethodId: string): OrderRecord {
    const cart = this.cartService.getCart(user);
    if (!cart.items.length) {
      throw new BadRequestException('Cart is empty');
    }

    const countries = new Set(cart.items.map((i) => i.country));
    if (countries.size > 1) {
      throw new BadRequestException(
        'Cart cannot contain items from multiple countries',
      );
    }
    const country = cart.items[0].country;

    const paymentMethod = this.db.paymentMethods.get(paymentMethodId);
    if (!paymentMethod) {
      throw new NotFoundException('Payment method not found');
    }

    if (user.role !== Role.ADMIN && paymentMethod.userId !== user.sub) {
      throw new ForbiddenException(
        'You can only checkout with your own payment method',
      );
    }

    const order: OrderRecord = {
      id: this.db.nextOrderId(),
      userId: user.sub,
      country,
      status: OrderStatus.PLACED,
      items: cart.items.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
      })),
      totalCents: cart.totalCents,
      paymentMethodId,
      createdAt: new Date().toISOString(),
    };

    this.db.orders.set(order.id, order);
    this.cartService.clearCart(user.sub);
    return order;
  }

  cancel(user: UserPayload, orderId: string): OrderRecord {
    const order = this.getById(user, orderId);
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Order is already cancelled');
    }
    order.status = OrderStatus.CANCELLED;
    this.db.orders.set(order.id, order);
    return order;
  }

  private canViewOrder(user: UserPayload, order: OrderRecord): boolean {
    if (user.role === Role.ADMIN) {
      return true;
    }
    if (user.role === Role.MEMBER) {
      return order.userId === user.sub;
    }
    if (user.role === Role.MANAGER) {
      return canAccessCountry(user, order.country);
    }
    return false;
  }
}
