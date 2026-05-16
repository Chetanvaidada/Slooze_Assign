import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { CheckoutDto } from './dto/checkout.dto';
import { OrdersService } from './orders.service';

@ApiBearerAuth()
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  list(@CurrentUser() user: UserPayload) {
    return this.ordersService.list(user);
  }

  @Get(':id')
  getOne(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    return this.ordersService.getById(user, id);
  }

  @Post('checkout')
  @Roles(Role.ADMIN, Role.MANAGER)
  checkout(@CurrentUser() user: UserPayload, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(user, dto.paymentMethodId);
  }

  @Post(':id/cancel')
  @Roles(Role.ADMIN, Role.MANAGER)
  cancel(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    return this.ordersService.cancel(user, id);
  }
}
