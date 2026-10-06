import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class GenerateHotelCheckInDto {
  // It comes from the token.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userCreatorId: number; // Change to CreatedBy

  @ApiProperty({
    type: String,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    type: String,
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({
    enum: LANG_ENUM,
    description:
      'Email template language for guest credential notifications. Defaults to tenant preferred language, then English.',
  })
  @IsOptional()
  @IsEnum(LANG_ENUM)
  emailLanguage?: LANG_ENUM;

  @ApiProperty({
    type: Date,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom: Date; // Timestamp in miliseconds

  @ApiProperty({
    type: Date,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo: Date; // Timestamp in miliseconds

  @ApiPropertyOptional({
    description: 'Reservation/booking code to store on the access-policy.',
    type: String,
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];

  @ApiProperty({
    description: 'Override skip warning for lock slot not found error',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiProperty({
    description:
      'Check for date range conflicts with existing access-policies for spaces and subspaces type room. USE CASE: Hotel Management Check-In',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForConflictingAccessPolicies?: boolean;

  @ApiProperty({
    description:
      'Automatically invalidate existing access-policies for spaces and subspaces type room that conflict with the new date range. USE CASE: Hotel Management Check-In',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidateConflictingAccessPolicies?: boolean;

  @ApiPropertyOptional({
    description:
      'Access access-credential types to create for this reservation (e.g. MOBILE_KEY, PIN_CODE_ONLINE, PIN_CODE_OFFLINE).',
    enum: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) =>
    Array.isArray(value) ? value : value ? [value] : [],
  )
  @IsArray()
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM, { each: true })
  accessCredentialTypes?: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM[];

  @ApiPropertyOptional({
    description:
      'Card UID for KEYCARD_ONLINE and KEYCARD_OFFLINE (decimal or hex from the card reader). Required when either type is included in accessCredentialTypes.',
    type: String,
    example: '3C65D3C2',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({
    description:
      'UPSM JSON from POST /check-in/prepare. Skips CardUPSM generation on KEYCARD_OFFLINE.',
    type: String,
  })
  @IsOptional()
  @IsString()
  precomputedUpsm?: string;

  @ApiPropertyOptional({
    description:
      'Physical card UID after successful encode. KEYCARD_OFFLINE keys are created already recorded.',
    type: String,
  })
  @IsOptional()
  @IsString()
  recordedCardUid?: string;

  @ApiPropertyOptional({
    description:
      'Skip KEYCARD_OFFLINE blacklist assertion when PREPARE already validated this UID.',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipBlacklistAssert?: boolean;

  @ApiPropertyOptional({
    description:
      'Epoch milliseconds of the operator Accept click. Copied to each created credential as confirmationTimeMs.',
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  acceptStartedAt?: number;
}
