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
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@ApiBearerAuth()
@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser() user: UserPayload) {
    return this.cartService.getCart(user);
  }

  @Post('items')
  addItem(@CurrentUser() user: UserPayload, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(user, dto.menuItemId, dto.quantity);
  }

  @Patch('items/:menuItemId')
  updateItem(
    @CurrentUser() user: UserPayload,
    @Param('menuItemId') menuItemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(user, menuItemId, dto.quantity);
  }

  @Delete('items/:menuItemId')
  removeItem(
    @CurrentUser() user: UserPayload,
    @Param('menuItemId') menuItemId: string,
  ) {
    return this.cartService.removeItem(user, menuItemId);
  }
}
