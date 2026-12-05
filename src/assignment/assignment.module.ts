import { Module } from '@nestjs/common';
import { AssignmentService } from './assignment.service.js';
import { AssignmentController } from './assignment.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Assignment } from './entities/assignment.entity.js';
import { OrderItem } from '../orders/entities/order-item.entity.js';
import { Assintant } from '../assintant/entities/assintant.entity.js';
import { Conversation } from '../conversation/entities/conversation.entity.js';
import { NotificationModule } from '../notification/notification.module.js';


@Module({
  imports: [
  TypeOrmModule.forFeature([
    Assignment,
    OrderItem,
    Assintant,
    Conversation,
  ]),
  NotificationModule,
],
  controllers: [AssignmentController],
  providers: [AssignmentService],
})
export class AssignmentModule {}
