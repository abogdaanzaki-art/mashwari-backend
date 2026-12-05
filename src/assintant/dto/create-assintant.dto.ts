import {
  IsArray,
  IsInt,
  ArrayNotEmpty,
  ArrayUnique,
  Min,
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateAssintantDto {

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  serviceIds: number[];

  @IsOptional()
  @IsString()
  @MaxLength(50)
  vehicleType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  vehicleModel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  vehiclePlateNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  vehicleColor?: string;
}