import { Type } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class PostLockDto {
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  // LockData from mobile SDK.
  @IsString()
  data: string;

  // Omnilock id written manually for testing.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  externalId?: number;

  // Overwrites the Lock of a Lock Slot.
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  shouldOverride?: boolean;
}
