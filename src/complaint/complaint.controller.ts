import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { ComplaintService } from './complaint.service.js';
import { CreateComplaintDto } from './dto/create-complaint.dto.js';
import { UpdateComplaintDto } from './dto/update-complaint.dto.js';

@Controller('complaint')
export class ComplaintController {
  constructor(private readonly complaintService: ComplaintService) {}

@Post()
create(
  @Req() req: { user: { id: number } },
  @Body() createComplaintDto: CreateComplaintDto,
) {
  return this.complaintService.create(
    req.user.id,
    createComplaintDto,
  );
}

  @Get()
findAll(
  @Req() req: { user: { id: number } },
) {
  return this.complaintService.findAll(req.user.id);
}


  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.complaintService.findOne(+id);
  }

@Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateComplaintDto: UpdateComplaintDto,
  ) {
    return this.complaintService.update(id,updateComplaintDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.complaintService.remove(id);
  }
}
