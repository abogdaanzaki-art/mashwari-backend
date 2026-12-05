import { PartialType } from '@nestjs/mapped-types';
import { CreateAssintantDto } from './create-assintant.dto.js';

export class UpdateAssintantDto extends PartialType(CreateAssintantDto) {}
