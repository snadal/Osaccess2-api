import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class UpdateTenantDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  subdomain?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsEnum(TIME_ZONE_ENUM)
  timeZone?: TIME_ZONE_ENUM;

  @ApiProperty({
    type: Date,
    required: false,
    description:
      'When set, tenant originates from OSA1→OSA2 migration (no admin/seed).',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  migratedAt?: Date | null;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isFullInitialized?: boolean;

  // OMNILOCK

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  omnilockId?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockUsername?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockPassword?: string;

  // SETTINGS
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  zipCode?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  city?: string;

  // OSACCESS URLs
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  osaccessServiceUrl?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  osaccessWebUrl?: string;

  // OMNILOCK SERVICE URL
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;
}
