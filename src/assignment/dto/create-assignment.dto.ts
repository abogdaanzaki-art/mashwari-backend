import {IsInt,Min} from 'class-validator';

export class CreateAssignmentDto {

  @IsInt()
  @Min(1)
  orderItemId: number;

  @IsInt()
  @Min(1)
  assistantId: number;
}