import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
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
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { UpdatePaymentMethodDto } from './dto/update-payment-method.dto';
import { PaymentsService } from './payments.service';

@ApiBearerAuth()
@Controller('payment-methods')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  list(@CurrentUser() user: UserPayload) {
    return this.paymentsService.list(user);
  }

  @Get(':id')
  getOne(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    return this.paymentsService.getById(user, id);
  }

  @Post()
  @Roles(Role.ADMIN)
  create(@CurrentUser() user: UserPayload, @Body() dto: CreatePaymentMethodDto) {
    return this.paymentsService.create(user, dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body() dto: UpdatePaymentMethodDto,
  ) {
    return this.paymentsService.update(user, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    return this.paymentsService.remove(user, id);
  }
}
