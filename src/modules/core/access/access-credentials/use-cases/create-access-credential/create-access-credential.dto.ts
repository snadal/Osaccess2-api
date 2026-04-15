import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../../organization/extension-settings/entities/extension-settings.entity';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../../entities/access-credential.entity';

export class CreateAccessCredentialDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  accessPolicyId: number;

  @ApiPropertyOptional({
    enum: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM)
  extension?: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @ApiProperty({
    enum: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  })
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM)
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessCredentials?: boolean;
  // Premisa: El invalidar previous accessCredentials solo aplica para el permision padre, no para los otros accessPolicies.

  @ApiPropertyOptional({
    description:
      'Bypass warning for lock slot not found error when creating a access-credential with a lock slot, if the lock slot is not found, is not active or does not have a lock assigned. USE CASE: All',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiPropertyOptional({
    description:
      'Bypass warning for duplicate access-keycard UID when creating a access-credential with a access-keycard, if the UID is already assigned to another active access-key. USE CASE: All',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForSameAccessKeyCardUID?: boolean;
}
