import {
  IsNumber,
  IsInt,
  Min,
  Max,
} from 'class-validator';

export class CreateSystemSettingDto {

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  platformCommission: number;

  @IsInt()
  @Min(1)
  tripsForFreeService: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  basePrice: number;
}