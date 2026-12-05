import {
  IsInt,
  IsString,
  IsNotEmpty,
  Min,
  MaxLength,
} from 'class-validator';

export class CreatePaymentDto {

  @IsInt()
  @Min(1)
  orderId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  method: string;
}