import { Module } from '@nestjs/common';
import { AssistantServiceService } from './assistant-service.service.js';
import { AssistantServiceController } from './assistant-service.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssistantService } from './entities/assistant-service.entity.js';
import { Assintant } from '../assintant/entities/assintant.entity.js';
import { Service } from '../services/entities/service.entity.js';

@Module({
  imports:[TypeOrmModule.forFeature([AssistantService,Assintant,Service])],
  controllers: [AssistantServiceController],
  providers: [AssistantServiceService],
})
export class AssistantServiceModule {}
