import { IsOptional, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class DeleteZoneDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'Zone ID to delete',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;
}
