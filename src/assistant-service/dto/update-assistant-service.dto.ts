import { PartialType } from '@nestjs/mapped-types';
import { CreateAssistantServiceDto } from './create-assistant-service.dto.js';

export class UpdateAssistantServiceDto extends PartialType(CreateAssistantServiceDto) {}
