import { Module } from '@nestjs/common';
import { SystemSettingService } from './system-setting.service.js';
import { SystemSettingController } from './system-setting.controller.js';
import { SystemSetting } from './entities/system-setting.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([SystemSetting])],
  controllers: [SystemSettingController],
  providers: [SystemSettingService],
})
export class SystemSettingModule {}
