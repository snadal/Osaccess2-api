import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsNotEmpty } from 'class-validator';

export class ExecuteLockSlotRemoteOpeningDto {
  @ApiProperty({
    type: Number,
    description: 'ID del LockSlot a abrir',

  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  ID: number;
}
