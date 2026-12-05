import { Controller, Get, Post, Body, Param, Req, ParseIntPipe } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { MessageService } from './message.service.js';
import { CreateMessageDto } from './dto/create-message.dto.js';

@Controller('message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    return this.messageService.create(
      req.user.id,
      createMessageDto,
    );
  }

  @Get('conversation/:conversationId')
  findAll(
    @Param('conversationId', ParseIntPipe) conversationId: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.messageService.findAll(
      conversationId,
      req.user.id,
    );
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.messageService.findOne(id, req.user.id);
  }
}
