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
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../extension-settings/entities/extension-settings.entity';
import { PERMISSION_ENTITY_TYPE_ENUM } from '../../entities/permission.entity';

export class CreatePermissionDto {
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
      'Automatically invalidate existing permissions for spaces and subspaces type room previous to new date range. USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousPermissions?: boolean;

  @ApiPropertyOptional({
    description:
      'Bypass warning for lock slot not found error when creating a permission with a lock slot, if the lock slot is not found, is not active or does not have a lock assigned. USE CASE: All',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiPropertyOptional({
    description:
      'Bypass warning for date range conflicts with existing permissions for space or subspace-type rooms. If the new date range overlaps an existing permission for a space or subspace, this suppresses the warning. InvalidateConflictingPermissions will be set to true. USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForConflictingPermissions?: boolean;
  // Premisa: Siempre se revisan todo los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true.
  // Los SubSpace heredan el valor de canBeReserved del Space.
  // En caso de Space type room con canBeReserved = false, se omite de la lista de rooms disponibles en Check-in, similar a "habitación privada" en OSAccess 1.
  // En caso de Space type commonarea con canBeReserved = true, se omite de la lista de areas comunes disponibles en Check-in. Se agrega a caso especial de reserva de commonarea donde un Staff podria reservar una area comun. Siendo esto un permiso extra al normal con isReserved = true.

  @ApiPropertyOptional({
    description:
      'Automatically invalidate existing permissions for spaces and subspaces type room that conflict with the new date range. InvalidateConflictingPermissions will be set to true. USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidateConflictingPermissions?: boolean;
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
      'Whether this permission is a reservation (e.g. hotel stay). USE CASE: Hotel Management Check-In',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isReserved?: boolean;

  @ApiPropertyOptional({
    description: 'Permission type: INDIVIDUAL or PROFILE_BASED',
    enum: PERMISSION_ENTITY_TYPE_ENUM,
  })
  @IsOptional()
  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type?: PERMISSION_ENTITY_TYPE_ENUM;
}
