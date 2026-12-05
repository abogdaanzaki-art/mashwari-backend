import { Module } from '@nestjs/common';
import { AddressService } from './address.service.js';
import { AddressController } from './address.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Address } from './entities/address.entity.js';
import { User } from '../users/entities/user.entity.js';
import { OrderItem } from '../orders/entities/order-item.entity.js';

@Module({
  imports:[TypeOrmModule.forFeature([Address,User,OrderItem])],
  controllers: [AddressController],
  providers: [AddressService],
})
export class AddressModule {}
