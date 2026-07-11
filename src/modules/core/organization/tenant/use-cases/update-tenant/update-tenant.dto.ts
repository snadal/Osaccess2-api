import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils';

import { TENANT_ENTITY_LANG_ENUM } from '../../entities/tenant.entity';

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

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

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

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'When true, online access keys (MOBILE_KEY, PIN_CODE_ONLINE, KEYCARD_ONLINE) are provisioned via AccessProvisioningTask queues instead of synchronous Omnilock calls.',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useQueues?: boolean;

  // CARD ENCODER SECTORS
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  cardEncoderSectors?: string;

  // INFRASTRUCTURE CODE DIGITS
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
