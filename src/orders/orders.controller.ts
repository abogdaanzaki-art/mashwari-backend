import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
create(
  @Req() req: { user: { id: number } },
  @Body() createOrderDto: CreateOrderDto,
) {
  return this.ordersService.create(
    req.user.id,
    createOrderDto,
  );
}

  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(+id);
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
