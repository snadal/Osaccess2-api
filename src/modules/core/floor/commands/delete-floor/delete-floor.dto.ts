import { IsOptional, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class DeleteFloorDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'Floor ID to delete',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;
}
