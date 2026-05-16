import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { canAccessCountry } from '../common/utils/access.util';
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { DatabaseService } from '../database/database.service';
import { RestaurantRecord } from '../database/models';

@Injectable()
export class RestaurantsService {
  constructor(private readonly db: DatabaseService) {}

  list(user: UserPayload): RestaurantRecord[] {
    return [...this.db.restaurants.values()].filter((r) =>
      canAccessCountry(user, r.country),
    );
  }

  getById(user: UserPayload, id: string): RestaurantRecord {
    const restaurant = this.db.restaurants.get(id);
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    if (!canAccessCountry(user, restaurant.country)) {
      throw new ForbiddenException(
        'You cannot access restaurants outside your country',
      );
    }
    return restaurant;
  }

  getMenu(user: UserPayload, id: string) {
    const restaurant = this.getById(user, id);
    return {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      country: restaurant.country,
      items: restaurant.menuItems,
    };
  }
}
