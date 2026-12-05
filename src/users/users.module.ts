import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Address } from '../address/entities/address.entity.js';
import { Assintant } from '../assintant/entities/assintant.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { Order } from '../orders/entities/order.entity.js';

@Module({
  imports:[TypeOrmModule.forFeature([User, Address, Assintant,UserRole,Order])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
