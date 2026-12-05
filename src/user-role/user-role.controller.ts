import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { Roles as RolesDecorator } from '../auth/roles.decorator.js';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { UserRoleService } from './user-role.service.js';
import { CreateUserRoleDto } from './dto/create-user-role.dto.js';

@RolesDecorator('ADMIN')
@Controller('user-role')
export class UserRoleController {
  constructor(private readonly userRoleService: UserRoleService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createUserRoleDto: CreateUserRoleDto,
  ) {
    return this.userRoleService.create(req.user.id, createUserRoleDto);
  }

  @Get()
  findAll() {
    return this.userRoleService.findAll();
  }

  @Get(':userId/:roleId')
  findOne(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.userRoleService.findOne(userId, roleId);
  }

  @Delete(':userId/:roleId')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.userRoleService.remove(req.user.id, userId, roleId);
  }
}
