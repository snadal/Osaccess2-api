import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateLockDto {
  @ApiProperty({
    description: 'Lock Slot ID.',
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  // LockData from mobile SDK.
  @ApiPropertyOptional({
    description:
      'LockData from mobile SDK. Required when manualExternalId is not provided.',
    type: String,
  })
  @IsOptional()
  @IsString()
  data?: string;

  @ApiPropertyOptional({
    description: 'External ID of the Lock. Only develoment purposes.',
    type: String,
  })
  @IsOptional()
  @IsString()
  manualExternalId?: string;

  // Overwrites the Lock of a Lock Slot.
  @ApiPropertyOptional({
    description: 'Overwrites the Lock of a Lock Slot.',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  shouldOverride?: boolean;
}
