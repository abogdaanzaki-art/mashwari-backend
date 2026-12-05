import { Injectable } from '@nestjs/common';
import { CreateAssistantServiceDto } from './dto/create-assistant-service.dto.js';
import { UpdateAssistantServiceDto } from './dto/update-assistant-service.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Assintant } from '../assintant/entities/assintant.entity.js';
import { AssistantService } from './entities/assistant-service.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class AssistantServiceService {
  constructor(
    @InjectRepository(AssistantService) private readonly assistantserv_Repository : Repository<AssistantService>
  ){}
  create(createAssistantServiceDto: CreateAssistantServiceDto) {
    return 'This action adds a new assistantService';
  }

  findAll() {
    return `This action returns all assistantService`;
  }

  findOne(id: number) {
    return `This action returns a #${id} assistantService`;
  }

  update(id: number, updateAssistantServiceDto: UpdateAssistantServiceDto) {
    return `This action updates a #${id} assistantService`;
  }

  remove(id: number) {
    return `This action removes a #${id} assistantService`;
  }
}
