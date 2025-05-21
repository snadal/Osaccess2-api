import { Transform, Type } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostLockDto {
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  // LockData from mobile SDK.
  @IsString()
  data: string;

  // Overwrites the Lock of a Lock Slot.
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  shouldOverride?: boolean;

  // Omnilock id written manually for testing.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  externalId?: number;
}
