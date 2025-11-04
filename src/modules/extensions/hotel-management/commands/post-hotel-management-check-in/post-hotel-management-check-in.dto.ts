import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostHotelManagementCheckInDto {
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
}
