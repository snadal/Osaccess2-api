import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { LANG_ENUM } from 'src/lib/constants/enum.constant';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostRootTenantInitializeDto {
  // MAIN PROPERTIES

  @IsString()
  name: string;

  @IsString()
  subdomain: string;

  @IsEnum(TIME_ZONE_ENUM)
  timeZone: TIME_ZONE_ENUM;

  // OMNILOCK

  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  omnilockId?: number;

  @IsString()
  omnilockUsername?: string;

  @IsString()
  omnilockPassword?: string;

  // ROOT AND ADMIN USER CREDENTIALS

  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;

  // LOCAL LOG SERVICE

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useLocalLogService?: boolean;

  // EXTERNAL LOG SERVICE

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useExternalLogService?: boolean;

  @IsOptional()
  @IsString()
  externalLogServiceUrl?: string;

  // SETTINGS

  @IsOptional()
  @IsEnum(LANG_ENUM)
  preferredLanguage?: LANG_ENUM;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
