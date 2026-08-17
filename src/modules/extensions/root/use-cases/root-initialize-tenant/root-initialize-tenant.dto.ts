import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class RootInitializeTenantDto {
  // MAIN PROPERTIES

  @IsString()
  name: string;

  @IsString()
  subdomain: string;

  @IsEnum(TIME_ZONE_ENUM)
  timeZone: TIME_ZONE_ENUM;

  /**
   * Origin marker: set when the tenant comes from OSA1→OSA2 migration.
   * null/omitted = new instance (admin + seed). Date = migrated (no admin/seed).
   */
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  migratedAt?: Date | null;

  // OSACCESS - SEED USERS

  @IsString()
  osaccessServiceUrl: string;

  @IsString()
  osaccessWebUrl: string;

  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @ValidateIf((o: RootInitializeTenantDto) => !o.migratedAt)
  @IsString()
  adminUserName?: string;

  @ValidateIf((o: RootInitializeTenantDto) => !o.migratedAt)
  @IsString()
  adminUserEmail?: string;

  // OMNILOCK

  @IsString()
  omnilockServiceUrl: string;

  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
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

  // SETTINGS - OPTIONAL (applied to settings singleton during seed)

  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
