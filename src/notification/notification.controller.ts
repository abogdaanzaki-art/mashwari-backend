import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe, NotFoundException } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { NotificationService } from './notification.service.js';
import { CreateNotificationDto } from './dto/create-notification.dto.js';
import { UpdateNotificationDto } from './dto/update-notification.dto.js';

@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  //@Post()
 // create(@Body() createNotificationDto: CreateNotificationDto) {
  //  return this.notificationService.create(createNotificationDto);
  //}

 @Get()
findAll(
  @Req() req: AuthenticatedRequest,
) {
  return this.notificationService.findAll(req.user.id);
}

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.notificationService.findOneOwned(id, req.user.id);
  }
    @Patch(':id/read')
  markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.notificationService.markAsRead(
      id,
      req.user.id,
    );
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    return this.notificationService.updateOwned(id, req.user.id, updateNotificationDto);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.notificationService.removeOwned(id, req.user.id);
  }
}
