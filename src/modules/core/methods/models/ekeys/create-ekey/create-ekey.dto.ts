import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class CreateEKeyDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  methodId?: number;
}
