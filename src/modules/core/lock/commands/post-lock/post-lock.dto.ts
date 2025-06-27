import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostLockDto {
  @ApiProperty({
    description: 'Lock Slot ID.',
    type: Number,
    required: true,
  })
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  // LockData from mobile SDK.
  @ApiProperty({
    description: 'LockData from mobile SDK.',
    type: String,
    required: true,
  })
  @IsString()
  data: string;

  @ApiProperty({
    description: 'External ID of the Lock. Only develoment purposes.',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  manualExternalId?: string;

  // Overwrites the Lock of a Lock Slot.
  @ApiProperty({
    description: 'Overwrites the Lock of a Lock Slot.',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  shouldOverride?: boolean;
}
