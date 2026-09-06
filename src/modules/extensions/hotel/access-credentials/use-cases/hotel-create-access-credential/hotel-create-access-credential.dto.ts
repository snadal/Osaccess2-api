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
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class HotelCreateAccessCredentialDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  accessPolicyId: number;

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
      'Physical card UID (decimal or hex). Required for KEYCARD_OFFLINE before UPSM generation.',
    type: String,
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
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessCredentials?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForSameAccessKeyCardUID?: boolean;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  precomputedUpsm?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  recordedCardUid?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipBlacklistAssert?: boolean;

  @ApiPropertyOptional({
    description:
      'Epoch milliseconds of the operator Accept click. Stored as confirmationTimeMs = now - acceptStartedAt (1–600000).',
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  acceptStartedAt?: number;
}
