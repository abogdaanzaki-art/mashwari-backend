import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, NotFoundException } from '@nestjs/common';
import { Roles as RolesDecorator } from '../auth/roles.decorator.js';
import { AssistantServiceService } from './assistant-service.service.js';
import { CreateAssistantServiceDto } from './dto/create-assistant-service.dto.js';
import { UpdateAssistantServiceDto } from './dto/update-assistant-service.dto.js';

// Assistant service competencies are managed through the assistant onboarding
// flow (AssintantController create/update). No client-facing routes are exposed.
@RolesDecorator('ADMIN')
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
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assistantServiceService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAssistantServiceDto: UpdateAssistantServiceDto,
  ) {
    return this.assistantServiceService.update(id, updateAssistantServiceDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.assistantServiceService.remove(id);
  }
}
