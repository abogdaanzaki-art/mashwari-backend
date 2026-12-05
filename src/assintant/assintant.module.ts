import { Module } from '@nestjs/common';
import { AssintantService } from './assintant.service.js';
import { AssintantController } from './assintant.controller.js';
import { Assintant } from './entities/assintant.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity.js';
import { AssistantService } from '../assistant-service/entities/assistant-service.entity.js';
import { Assignment } from '../assignment/entities/assignment.entity.js';
import { Payment } from '../payments/entities/payment.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { Service } from '../services/entities/service.entity.js';
import { Role } from '../roles/entities/role.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Assintant,User,UserRole,AssistantService,Assignment,Payment,Service,Role])],
  controllers: [AssintantController],
  providers: [AssintantService],
})
export class AssintantModule {}
