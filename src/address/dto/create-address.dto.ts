import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateAddressDto {

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  addressline: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city: string;
}