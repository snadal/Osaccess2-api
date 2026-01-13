import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';

export class CreateEKeyDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  methodId?: number;
}
