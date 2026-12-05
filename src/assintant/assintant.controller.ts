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
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createAssintantDto: CreateAssintantDto,
  ) {
    return this.assintantService.create(req.user.id, createAssintantDto);
  }

  @Get('me')
  findMe(@Req() req: AuthenticatedRequest) {
    return this.assintantService.findMeByUserId(req.user.id);
  }

  @Patch('me')
  updateMe(
    @Req() req: AuthenticatedRequest,
    @Body() updateAssintantDto: UpdateAssintantDto,
  ) {
    return this.assintantService.updateMe(req.user.id, updateAssintantDto);
  }

  @Roles('ADMIN')
  @Get()
  findAll() {
    return this.assintantService.findAll();
  }

  @Roles('ADMIN')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assintantService.findOne(id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAssintantDto: UpdateAssintantDto,
  ) {
    return this.assintantService.update(id, updateAssintantDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.assintantService.remove(id);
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
