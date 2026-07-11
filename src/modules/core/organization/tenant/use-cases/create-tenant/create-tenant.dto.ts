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

export class CreateTenantDto {
  // MAIN PROPERTIES

  @IsString()
  name: string;

  @IsString()
  subdomain: string;

  @IsEnum(TIME_ZONE_ENUM)
  timeZone: TIME_ZONE_ENUM;

  // OSACCESS

  @IsString()
  osaccessServiceUrl: string;

  @IsString()
  osaccessWebUrl: string;

  // OMNILOCK

  @IsString()
  omnilockServiceUrl: string;

  @Type(() => Number)
  @IsNumber()
  omnilockId: number;

  @IsString()
  omnilockUsername: string;

  @IsString()
  omnilockPassword: string;

  // LOG SERVICE - OPTIONAL

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useLocalLogService?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useExternalLogService?: boolean;

  @IsOptional()
  @IsString()
  externalLogServiceUrl?: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useQueues?: boolean;

  // SETTINGS - OPTIONAL

  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
