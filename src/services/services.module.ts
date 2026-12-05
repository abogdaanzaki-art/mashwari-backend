import { Module } from '@nestjs/common';
import { ServicesService } from './services.service.js';
import { ServicesController } from './services.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from './entities/service.entity.js';
import { AssistantService } from '../assistant-service/entities/assistant-service.entity.js';
import { OrderItem } from '../orders/entities/order-item.entity.js';


@Module({
  imports: [TypeOrmModule.forFeature([Service,AssistantService,OrderItem])],
  controllers: [ServicesController],
  providers: [ServicesService],
})
export class ServicesModule {}
