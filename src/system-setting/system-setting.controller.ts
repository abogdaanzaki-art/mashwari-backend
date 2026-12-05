import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { SystemSettingService } from './system-setting.service.js';
import { CreateSystemSettingDto } from './dto/create-system-setting.dto.js';
import { UpdateSystemSettingDto } from './dto/update-system-setting.dto.js';

@Controller('system-setting')
export class SystemSettingController {
  constructor(private readonly systemSettingService: SystemSettingService) {}

  @Public()
  @Get()
  findAll() {
    return this.systemSettingService.findOne();
  }

  @Public()
  @Get()
  findOne() {
    return this.systemSettingService.findOne();
  }

  @Roles('ADMIN')
  @Post()
  create(@Body() createSystemSettingDto: CreateSystemSettingDto) {
    return this.systemSettingService.create(createSystemSettingDto);
  }

  @Roles('ADMIN')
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
