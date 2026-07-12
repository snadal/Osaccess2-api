import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class LaunchTenantSeedDto {
  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;

  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;
}
