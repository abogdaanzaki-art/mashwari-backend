import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Req } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator.js';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { AssintantService } from './assintant.service.js';
import { CreateAssintantDto } from './dto/create-assintant.dto.js';
import { UpdateAssintantDto } from './dto/update-assintant.dto.js';

@Controller('assintant')
export class AssintantController {
  constructor(private readonly assintantService: AssintantService) {}

  @Post()
  create(@Req() req: AuthenticatedRequest,
  @Body() createAssintantDto: CreateAssintantDto) {
    return this.assintantService.create(req.user.id, createAssintantDto);
  }

  @Get()
  findAll() {
    return this.assintantService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assintantService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAssintantDto: UpdateAssintantDto) {
    return this.assintantService.update(+id, updateAssintantDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.assintantService.remove(+id);
  }

   @Roles('ADMIN')
  @Patch(':id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.assintantService.approve(id);
  }
  @Roles('ADMIN')
  @Patch(':id/reject')
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.assintantService.reject(id);
  }
}
