import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class UnlinkLockSlotLockDto {
  @ApiPropertyOptional({
    type: Number,
    description: 'LockSlot ID to unlink its Lock',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;
}
