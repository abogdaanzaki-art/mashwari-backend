import {
  IsInt,
  IsEnum,
  IsDateString,
  IsNotEmpty,
  Min,
  ValidateIf,
} from 'class-validator';

import { executionType } from '../entities/order-item.entity.js';

export class CreateOrderItemDto {

  @IsInt()
  @Min(1)
  serviceId: number;

  @IsInt()
  @Min(1)
  addressId: number;

  @IsInt()
  @Min(1)
  durationHours: number;

  @IsEnum(executionType)
  executionType: executionType;

  @ValidateIf(
    (o) => o.executionType === executionType.SCHEDULED,
  )
  @IsNotEmpty()
  @IsDateString()
  scheduledStartAt?: string;
}