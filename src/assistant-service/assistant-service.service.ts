import { Injectable } from '@nestjs/common';
import { CreateAssistantServiceDto } from './dto/create-assistant-service.dto.js';
import { UpdateAssistantServiceDto } from './dto/update-assistant-service.dto.js';

@Injectable()
export class AssistantServiceService {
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
