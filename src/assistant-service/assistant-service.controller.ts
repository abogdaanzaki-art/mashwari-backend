import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AssistantServiceService } from './assistant-service.service.js';
import { CreateAssistantServiceDto } from './dto/create-assistant-service.dto.js';
import { UpdateAssistantServiceDto } from './dto/update-assistant-service.dto.js';

@Controller('assistant-service')
export class AssistantServiceController {
  constructor(private readonly assistantServiceService: AssistantServiceService) {}

  @Post()
  create(@Body() createAssistantServiceDto: CreateAssistantServiceDto) {
    return this.assistantServiceService.create(createAssistantServiceDto);
  }

  @Get()
  findAll() {
    return this.assistantServiceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assistantServiceService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAssistantServiceDto: UpdateAssistantServiceDto) {
    return this.assistantServiceService.update(+id, updateAssistantServiceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.assistantServiceService.remove(+id);
  }
}
