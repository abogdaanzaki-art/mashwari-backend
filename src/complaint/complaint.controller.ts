import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator.js';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.js';
import { ComplaintService } from './complaint.service.js';
import { CreateComplaintDto } from './dto/create-complaint.dto.js';
import { UpdateComplaintDto } from './dto/update-complaint.dto.js';

@Controller('complaint')
export class ComplaintController {
  constructor(private readonly complaintService: ComplaintService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createComplaintDto: CreateComplaintDto,
  ) {
    return this.complaintService.create(req.user.id, createComplaintDto);
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.complaintService.findAll(req.user.id);
  }

  @Roles('ADMIN')
  @Get('all')
  findAllAdmin() {
    return this.complaintService.findAllAdmin();
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    if (req.user.roles.includes('ADMIN')) {
      return this.complaintService.findOneAdmin(id);
    }
    return this.complaintService.findOneOwned(id, req.user.id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateComplaintDto: UpdateComplaintDto,
  ) {
    return this.complaintService.update(id, updateComplaintDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.complaintService.remove(id);
  }
}
