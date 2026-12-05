import { Module } from '@nestjs/common';
import { ComplaintService } from './complaint.service.js';
import { ComplaintController } from './complaint.controller.js';
import { Order } from '../orders/entities/order.entity.js';
import { Complaint } from './entities/complaint.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Complaint, Order])],  
  controllers: [ComplaintController],
  providers: [ComplaintService],
})
export class ComplaintModule {}
