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
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class GenerateHotelManagementCheckInDto {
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
  email: string;

  @ApiProperty({
    type: String,
  })
  @IsOptional()
  @IsString()
  phoneNumber: string;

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
    description: 'Reservation/booking code to store on the permission.',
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
      'Check for date range conflicts with existing permissions for spaces and subspaces type room. USE CASE: Hotel Management Check-In',
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForConflictingPermissions?: boolean;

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

  @ApiPropertyOptional({
    description:
      'Access method types to create for this reservation (e.g. MOBILE_KEY, PIN_CODE).',
    enum: METHOD_ENTITY_TYPE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) =>
    Array.isArray(value) ? value : value ? [value] : [],
  )
  @IsArray()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM, { each: true })
  methodTypes?: METHOD_ENTITY_TYPE_ENUM[];
}
