import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator.js';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(
      req.user.id,
      createOrderDto,
    );
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.ordersService.findOne(id, req.user.id);
  }

  @Patch(':id')
update(
  @Param('id') id: number,
  @Req() req: { user: { id: number } },
  @Body() updateOrderDto: UpdateOrderDto,
) {
  return this.ordersService.update(
    +id,
    req.user.id,
    updateOrderDto,
  );
}

@Delete(':id')
remove(
  @Param('id') id: number,
  @Req() req: { user: { id: number } },
) {
  return this.ordersService.remove(
    +id,
    req.user.id,
  );
}
}
