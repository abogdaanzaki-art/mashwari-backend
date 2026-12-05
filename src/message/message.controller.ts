import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { MessageService } from './message.service.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';

@Controller('message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

   @Post()
  create(
    @Req() req: { user: { id: number } },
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
    @Req() req: { user: { id: number } },
  ) {
    return this.messageService.findAll(
      conversationId,
      req.user.id,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.messageService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMessageDto: UpdateMessageDto) {
    return this.messageService.update(+id, updateMessageDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.messageService.remove(+id);
  }
}
