import {
  IsInt,
  IsEnum,
  IsString,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';

import { MessageType } from '../entities/message.entity.js';

export class CreateMessageDto {

  @IsInt()
  @Min(1)
  conversationId: number;

  @IsEnum(MessageType)
  type: MessageType;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  attachmentUrl?: string;
}