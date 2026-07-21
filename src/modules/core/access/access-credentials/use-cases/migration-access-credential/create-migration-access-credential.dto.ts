import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../../entities/access-credential.entity';

/**
 * Create KEYCARD_OFFLINE credential for OSA1→OSA2 migration.
 * `keyResult` is the OSA1 tarjetahuesped.xmldata (UPSM JSON string).
 */
export class CreateMigrationAccessCredentialDto {
  @ApiProperty({ type: Number })
  @Type(() => Number)
  @IsNumber()
  accessPolicyId: number;

  @ApiProperty({
    type: String,
    description:
      'UPSM CardOSAccess JSON string from OSA1 xmldata. Stored as AccessCredential.keyResult.',
  })
  @IsString()
  @MinLength(2)
  keyResult: string;

  @ApiPropertyOptional({
    enum: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    default: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
  })
  @IsOptional()
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM)
  type?: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  @ApiPropertyOptional({
    enum: SETTINGS_ENTITY_EXTENSION_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(SETTINGS_ENTITY_EXTENSION_LIST_ENUM)
  extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForSameAccessKeyCardUID?: boolean;
}
