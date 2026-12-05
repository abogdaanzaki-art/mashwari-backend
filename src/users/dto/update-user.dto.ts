import { PartialType, OmitType } from '@nestjs/mapped-types';
import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['password'] as const),
) {

  @ValidateIf((o) => o.newPassword !== undefined)
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ValidateIf((o) => o.currentPassword !== undefined)
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  newPassword: string;
}