import { Module } from '@nestjs/common';
import { MessageService } from './message.service.js';
import { MessageController } from './message.controller.js';
import { Conversation } from '../conversation/entities/conversation.entity.js';
import { Message } from './entities/message.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([
  Message,
  Conversation,
])],
  controllers: [MessageController],
  providers: [MessageService],
})
export class MessageModule {}
