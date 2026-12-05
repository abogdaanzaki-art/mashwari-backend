import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { ConversationService } from './conversation.service.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { UpdateConversationDto } from './dto/update-conversation.dto.js';

@Controller('conversation')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  create(@Body() createConversationDto: CreateConversationDto) {
    return this.conversationService.create(createConversationDto);
  }

  // عرض محادثات المستخدم
@Get()
findAll(
  @Req() req: { user: { id: number } },
) {
  return this.conversationService.findAll(req.user.id);
}

// عرض محادثة محددة
@Get(':id')
findOne(
  @Param('id', ParseIntPipe) id: number,
  @Req() req: { user: { id: number } },
) {
  return this.conversationService.findOne(id, req.user.id);
}

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateConversationDto: UpdateConversationDto) {
    return this.conversationService.update(+id, updateConversationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.conversationService.remove(+id);
  }
}
