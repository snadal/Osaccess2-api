import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class SyncLockDto {
  @ApiProperty({
    type: Number,
    description: 'Lock ID',
  })
  @Type(() => Number)
  @IsNumber()
  id: number;
}
