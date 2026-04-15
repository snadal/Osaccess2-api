import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class DeleteLockSlotDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'Lock slot ID to delete',
  })
  @Type(() => Number)
  @IsNumber()
  id: number;
}
