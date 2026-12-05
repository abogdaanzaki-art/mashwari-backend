import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator.js';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { AssignmentService } from './assignment.service.js';
import { CreateAssignmentDto } from './dto/create-assignment.dto.js';
import { UpdateAssignmentDto } from './dto/update-assignment.dto.js';

@Controller('assignment')
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Roles('ADMIN')
  @Post()
  create(@Body() createAssignmentDto: CreateAssignmentDto) {
    return this.assignmentService.create(createAssignmentDto);
  }

  @Roles('ADMIN')
  @Get()
  findAll() {
    return this.assignmentService.findAll();
  }

  @Roles('ASSISTANT')
  @Get('mine')
  findMine(@Req() req: AuthenticatedRequest) {
    return this.assignmentService.findMine(req.user.id);
  }

  @Roles('ADMIN')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assignmentService.findOne(id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAssignmentDto: UpdateAssignmentDto,
  ) {
    return this.assignmentService.update(id, updateAssignmentDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.assignmentService.remove(id);
  }

  @Roles('ASSISTANT')
  @Patch(':id/accept')
  accept(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assignmentService.acceptForAuthenticatedUser(id, req.user.id);
  }

  @Roles('ASSISTANT')
  @Patch(':id/reject')
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assignmentService.rejectForAuthenticatedUser(id, req.user.id);
  }
}
