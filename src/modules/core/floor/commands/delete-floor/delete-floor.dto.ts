import { IsOptional, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class DeleteFloorDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;
}
