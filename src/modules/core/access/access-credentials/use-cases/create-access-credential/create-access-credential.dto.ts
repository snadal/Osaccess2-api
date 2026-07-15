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
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from '../../../../organization/settings/entities/settings.entity';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../../entities/access-credential.entity';

export class CreateAccessCredentialDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  accessPolicyId: number;

  @ApiPropertyOptional({
    enum: SETTINGS_ENTITY_EXTENSION_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(SETTINGS_ENTITY_EXTENSION_LIST_ENUM)
  extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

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
    description:
      'Physical card UID (decimal or hex). Required for KEYCARD_OFFLINE before UPSM generation — validated against overlapping blackList entries.',
    type: String,
    example: '3323628346',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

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
    enum: LANG_ENUM,
    description:
      'Email template language for credential notifications. Defaults to tenant preferred language, then English.',
  })
  @IsOptional()
  @IsEnum(LANG_ENUM)
  emailLanguage?: LANG_ENUM;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessCredentials?: boolean;
  // Note: invalidating previous access credentials only applies to the parent policy, not sibling policies.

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
      'Bypass warning for duplicate keycard UID when creating a access-credential with a keycard, if the UID is already assigned to another active access-key. USE CASE: All',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForSameAccessKeyCardUID?: boolean;
}
