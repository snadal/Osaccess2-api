import { IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class DeleteFloorDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;
}
