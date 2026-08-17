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

export class CreateTenantDto {
  // MAIN PROPERTIES

  @IsString()
  name: string;

  @IsString()
  subdomain: string;

  @IsEnum(TIME_ZONE_ENUM)
  timeZone: TIME_ZONE_ENUM;

  /** Set when created from OSA1→OSA2 migration; null/omitted = new instance. */
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  migratedAt?: Date | null;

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
}
