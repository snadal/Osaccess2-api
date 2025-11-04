import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostTenantDto {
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

  // SETTINGS - OPTIONAL

  @IsOptional()
  @IsEnum(LANG_ENUM)
  preferredLanguage?: LANG_ENUM;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
