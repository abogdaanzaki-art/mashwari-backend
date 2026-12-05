import { Module } from '@nestjs/common';
import { ConversationService } from './conversation.service.js';
import { ConversationController } from './conversation.controller.js';
import { Conversation } from './entities/conversation.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Assintant } from '../assintant/entities/assintant.entity.js';

@Module({imports: [TypeOrmModule.forFeature([Conversation,Assintant]) ],
  controllers: [ConversationController],
  providers: [ConversationService],
  exports: [ConversationService],

})
export class ConversationModule {}
