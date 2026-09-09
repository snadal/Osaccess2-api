import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class LaunchTenantSeedDto {
  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  /** Migration origin: create root/roles/settings, skip admin/card reader, remove existing Admin. */
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipAdminAndSample?: boolean;

  @ValidateIf((o: LaunchTenantSeedDto) => !o.skipAdminAndSample)
  @IsString()
  adminUserName?: string;

  @ValidateIf((o: LaunchTenantSeedDto) => !o.skipAdminAndSample)
  @IsString()
  adminUserEmail?: string;

  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
