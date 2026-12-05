import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SystemSettingService } from './system-setting.service.js';
import { CreateSystemSettingDto } from './dto/create-system-setting.dto.js';
import { UpdateSystemSettingDto } from './dto/update-system-setting.dto.js';

@Controller('system-setting')
export class SystemSettingController {
  constructor(private readonly systemSettingService: SystemSettingService) {}

  @Post()
  create(@Body() createSystemSettingDto: CreateSystemSettingDto) {
    return this.systemSettingService.create(createSystemSettingDto);
  }

  @Get()
  findAll() {
    return this.systemSettingService.findAll();
  }

@Get()
findOne() {
  return this.systemSettingService.findOne();
}

@Patch()
update(
  @Body() updateSystemSettingDto: UpdateSystemSettingDto,
) {
  return this.systemSettingService.update(updateSystemSettingDto);
}

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.systemSettingService.remove(+id);
  }
}
