import { Controller, Get, Param, Req, ParseIntPipe } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { ConversationService } from './conversation.service.js';

@Controller('conversation')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  // عرض محادثات المستخدم
  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.conversationService.findAll(req.user.id);
  }

  // عرض محادثة محددة
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.conversationService.findOne(id, req.user.id);
  }
}
