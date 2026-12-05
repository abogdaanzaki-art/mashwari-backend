import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from './entities/service.entity.js';
import { Repository } from 'typeorm';
import { AssistantService } from '../assistant-service/entities/assistant-service.entity.js';

@Injectable()
export class ServicesService {
  constructor(
  @InjectRepository(Service)
  private readonly serviceRepository:Repository<Service>,
  @InjectRepository(AssistantService)
  private readonly AssistantServiceRepository:Repository<AssistantService>
){}
  async create(createServiceDto: CreateServiceDto) {
  const name = createServiceDto.name.trim();
  const existingService = await this.serviceRepository.findOne({
    where: { name },
  });
  if (existingService) {
    throw new NotFoundException('Service already exists');
  }
  const service =  this.serviceRepository.create({
    name,
    description: createServiceDto.description,
    basePrice: createServiceDto.basePrice.toFixed(2),
  });
  return await this.serviceRepository.save(service);
}
  

  findAll() {
    return this.serviceRepository.find();
  }

  async findOne(id: number) {
    const service = await this.serviceRepository.findOne({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return service;
  }

  async update(id: number, updateServiceDto: UpdateServiceDto) {

  // البحث عن الخدمة
  const service = await this.serviceRepository.findOne({
    where: { id },
  });

  if (!service) {
    throw new NotFoundException('Service not found');
  }

  // تعديل الاسم
  if (updateServiceDto.name !== undefined) {

    const name = updateServiceDto.name.trim();

    const existingService = await this.serviceRepository.findOne({
      where: { name },
    });

    if (existingService && existingService.id !== id) {
      throw new NotFoundException('Service already exists');
    }

    service.name = name;
  }
  if (updateServiceDto.description !== undefined) {
    service.description = updateServiceDto.description.trim();
  }
  if (updateServiceDto.basePrice !== undefined) {
    service.basePrice = updateServiceDto.basePrice.toFixed(2);
  }
  return await this.serviceRepository.save(service);
}
async remove(id: number) {

  const service = await this.serviceRepository.findOne({
    where: { id },
    relations: {
      assistantServices: true,
      orderItems: true,
    },
  });
  if (!service) {
    throw new NotFoundException('Service not found');
  }
  if (service.orderItems.length > 0) {
    throw new NotFoundException('Cannot delete service because it is used in existing orders');
  }
  if (service.assistantServices.length > 0) {
    await this.AssistantServiceRepository.remove(
      service.assistantServices,
    );
  }
  await this.serviceRepository.remove(service);
  return {message: 'Service deleted successfully',id};
}
}
