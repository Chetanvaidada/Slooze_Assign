import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserPayload } from '../common/interfaces/user-payload.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RestaurantsService } from './restaurants.service';

@ApiBearerAuth()
@Controller('restaurants')
@UseGuards(JwtAuthGuard)
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  list(@CurrentUser() user: UserPayload) {
    return this.restaurantsService.list(user);
  }

  @Get(':id/menu')
  getMenu(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    return this.restaurantsService.getMenu(user, id);
  }

  @Get(':id')
  getOne(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    return this.restaurantsService.getById(user, id);
  }
}
