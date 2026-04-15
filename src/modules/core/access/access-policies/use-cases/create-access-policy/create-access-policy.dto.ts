import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from '../../entities/access-policy.entity';

export class CreateAccessPolicyDto {
  @ApiPropertyOptional({
    enum: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM)
  extension?: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  createdById: number; // It comes from the token.

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  ownerId: number;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom?: Date; // Timestamp in miliseconds

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo?: Date; // Timestamp in miliseconds

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  checkInAt?: Date; // Timestamp in miliseconds

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  checkOutAt?: Date; // Timestamp in miliseconds

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  confirmedAt?: Date; // Timestamp in miliseconds

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  buildingIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  floorIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];

  @ApiPropertyOptional({
    description:
      'Automatically invalidate existing access-policies for spaces and subspaces type room previous to new date range. USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessPolicies?: boolean;

  @ApiPropertyOptional({
    description:
      'Bypass warning for lock slot not found error when creating a access-policy with a lock slot, if the lock slot is not found, is not active or does not have a lock assigned. USE CASE: All',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiPropertyOptional({
    description:
      'Bypass warning for date range conflicts with existing access-policies for space or subspace-type rooms. If the new date range overlaps an existing access-policy for a space or subspace, this suppresses the warning. InvalidateConflictingAccessPolicies will be set to true. USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForConflictingAccessPolicies?: boolean;
  // Premisa: Siempre se revisan todo los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true.
  // Los SubSpace heredan el valor de canBeReserved del Space.
  // En caso de Space type room con canBeReserved = false, se omite de la lista de rooms disponibles en Check-in, similar a "habitación privada" en OSAccess 1.
  // En caso de Space type commonarea con canBeReserved = true, se omite de la lista de areas comunes disponibles en Check-in. Se agrega a caso especial de reserva de commonarea donde un Staff podria reservar una area comun. Siendo esto un permiso extra al normal con isReserved = true.

  @ApiPropertyOptional({
    description:
      'Automatically invalidate existing access-policies for spaces and subspaces type room that conflict with the new date range. InvalidateConflictingAccessPolicies will be set to true. USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidateConflictingAccessPolicies?: boolean;
  // Premisa: Si se decide invalidar, se invalidan todos los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true que entran en el conflicto.

  @ApiPropertyOptional({
    description:
      'Reservation or booking code. USE CASE: Hotel Management Check-In',
    type: String,
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    description:
      'Whether this access-policy is a reservation (e.g. hotel stay). USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isReserved?: boolean;

  @ApiPropertyOptional({
    description: 'AccessPolicy type: INDIVIDUAL or ACCESS_PROFILE_BASED',
    enum: ACCESS_POLICY_ENTITY_TYPE_ENUM,
  })
  @IsOptional()
  @IsEnum(ACCESS_POLICY_ENTITY_TYPE_ENUM)
  type?: ACCESS_POLICY_ENTITY_TYPE_ENUM;
}
