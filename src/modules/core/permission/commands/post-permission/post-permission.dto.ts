import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostPermissionDto {
  // It comes from the token.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userCreatorId: number; // Change to CreatedBy

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  userOwnerId: number; // Change to OwnerId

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

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  zoneIds?: number[];

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  floorIds?: number[];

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
      'Check for date range conflicts with existing permissions for spaces and subspaces type room. USE CASE: Hotel Management Check-In',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForConflictingPermissions?: boolean;
  // Premisa: Siempre se revisan todo los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true.
  // Los SubSpace heredan el valor de canBeReserved del Space.
  // En caso de Space type room con canBeReserved = false, se omite de la lista de rooms disponibles en Check-in, similar a "habitación privada" en OSAccess 1.
  // En caso de Space type commonarea con canBeReserved = true, se omite de la lista de areas comunes disponibles en Check-in. Se agrega a caso especial de reserva de commonarea donde un Staff podria reservar una area comun. Siendo esto un permiso extra al normal con isReserved = true.

  @ApiProperty({
    description:
      'Automatically invalidate existing permissions for spaces and subspaces type room that conflict with the new date range. USE CASE: Hotel Management Check-In',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidateConflictingPermissions?: boolean;
  // Premisa: Si se decide invalidar, se invalidan todos los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true que entran en el conflicto.
}
