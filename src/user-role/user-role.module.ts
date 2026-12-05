import { Module } from '@nestjs/common';
import { UserRoleService } from './user-role.service.js';
import { UserRoleController } from './user-role.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserRole } from './entities/user-role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserRole,User,Role])],
  controllers: [UserRoleController],
  providers: [UserRoleService],
})
export class UserRoleModule {}
