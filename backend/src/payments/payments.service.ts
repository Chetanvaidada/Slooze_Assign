import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { canAccessCountry } from '../common/utils/access.util';
import { DatabaseService } from '../database/database.service';
import { PaymentMethodRecord } from '../database/models';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { UpdatePaymentMethodDto } from './dto/update-payment-method.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly db: DatabaseService) {}

  list(user: UserPayload): PaymentMethodRecord[] {
    return [...this.db.paymentMethods.values()].filter((pm) =>
      this.canViewPaymentMethod(user, pm),
    );
  }

  getById(user: UserPayload, id: string): PaymentMethodRecord {
    const pm = this.db.paymentMethods.get(id);
    if (!pm) {
      throw new NotFoundException('Payment method not found');
    }
    if (!this.canViewPaymentMethod(user, pm)) {
      throw new ForbiddenException('You cannot access this payment method');
    }
    return pm;
  }

  create(
    user: UserPayload,
    dto: CreatePaymentMethodDto,
  ): PaymentMethodRecord {
    this.assertTargetUserInScope(user, dto.userId);
    const record: PaymentMethodRecord = {
      id: this.db.nextPaymentMethodId(),
      userId: dto.userId,
      label: dto.label,
      last4: dto.last4,
      brand: dto.brand,
    };
    this.db.paymentMethods.set(record.id, record);
    return record;
  }

  update(
    user: UserPayload,
    id: string,
    dto: UpdatePaymentMethodDto,
  ): PaymentMethodRecord {
    const pm = this.getById(user, id);
    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can modify payment methods');
    }
    if (dto.label !== undefined) {
      pm.label = dto.label;
    }
    if (dto.last4 !== undefined) {
      pm.last4 = dto.last4;
    }
    if (dto.brand !== undefined) {
      pm.brand = dto.brand;
    }
    this.db.paymentMethods.set(pm.id, pm);
    return pm;
  }

  remove(user: UserPayload, id: string): { deleted: boolean } {
    const pm = this.getById(user, id);
    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can delete payment methods');
    }
    this.db.paymentMethods.delete(pm.id);
    return { deleted: true };
  }

  private canViewPaymentMethod(
    user: UserPayload,
    pm: PaymentMethodRecord,
  ): boolean {
    if (user.role === Role.ADMIN) {
      return true;
    }
    if (user.role === Role.MANAGER) {
      const owner = this.db.users.get(pm.userId);
      if (!owner?.country) {
        return pm.userId === user.sub;
      }
      return canAccessCountry(user, owner.country);
    }
    return pm.userId === user.sub;
  }

  private assertTargetUserInScope(
    admin: UserPayload,
    targetUserId: string,
  ): void {
    const target = this.db.users.get(targetUserId);
    if (!target) {
      throw new NotFoundException('User not found');
    }
    if (admin.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can modify payment methods');
    }
    if (target.country && !canAccessCountry(admin, target.country)) {
      throw new ForbiddenException(
        'Cannot assign payment methods outside your scope',
      );
    }
  }
}
