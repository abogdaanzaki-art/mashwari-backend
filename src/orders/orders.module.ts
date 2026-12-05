import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Payment } from '../payments/entities/payment.entity.js';

import { OrderItem } from './entities/order-item.entity.js';
import { Address } from '../address/entities/address.entity.js';
import { Service } from '../services/entities/service.entity.js';
@Module({
  imports: [TypeOrmModule.forFeature([Order,User,Address,OrderItem,Payment,Service])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
