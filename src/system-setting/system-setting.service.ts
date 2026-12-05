import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSystemSettingDto } from './dto/create-system-setting.dto.js';
import { UpdateSystemSettingDto } from './dto/update-system-setting.dto.js';
import { Repository } from 'typeorm';
import { SystemSetting } from './entities/system-setting.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SystemSettingService {
  constructor(
  @InjectRepository(SystemSetting)
  private readonly systemSettingRepository: Repository<SystemSetting>,
) {}
async create(createSystemSettingDto: CreateSystemSettingDto) {

  // 1. التأكد من عدم وجود إعدادات سابقة
  const existingSetting = await this.systemSettingRepository.count();

  if (existingSetting > 0) {
    throw new NotFoundException('System settings already exist');
  }
  // 2. إنشاء الإعدادات
  const setting = this.systemSettingRepository.create({
    platformCommission:
      createSystemSettingDto.platformCommission.toFixed(2),

    tripsForFreeService:
      createSystemSettingDto.tripsForFreeService,

    basePrice:
      createSystemSettingDto.basePrice.toFixed(2),
  });

  // 3. حفظ الإعدادات
  return await this.systemSettingRepository.save(setting);
}

async findOne() {
  const settings = await this.systemSettingRepository.find({
    take: 1,
    order: {
      id: 'ASC',
    },
  });
  if (settings.length === 0) {
    throw new NotFoundException('System settings not found');
  }
  return settings[0];
}

async update(updateSystemSettingDto: UpdateSystemSettingDto) {
  const settings = await this.findOne();

  // 2. تعديل العمولة
  if (updateSystemSettingDto.platformCommission !== undefined) {
    settings.platformCommission =
      updateSystemSettingDto.platformCommission.toFixed(2);
  }

  // 3. تعديل عدد المشاوير
  if (updateSystemSettingDto.tripsForFreeService !== undefined) {
    settings.tripsForFreeService =
      updateSystemSettingDto.tripsForFreeService;
  }

  // 4. تعديل السعر الأساسي
  if (updateSystemSettingDto.basePrice !== undefined) {
    settings.basePrice =
      updateSystemSettingDto.basePrice.toFixed(2);
  }

  // 5. حفظ التعديلات
  return await this.systemSettingRepository.save(settings);
}

async remove(id: number) {
  const setting = await this.systemSettingRepository.findOne({
    where: { id },
  });
  if (!setting) {
    throw new NotFoundException('System settings not found');
  }
  await this.systemSettingRepository.remove(setting);
  return {
    message: 'System settings deleted successfully',
    id,
  };
}
}
