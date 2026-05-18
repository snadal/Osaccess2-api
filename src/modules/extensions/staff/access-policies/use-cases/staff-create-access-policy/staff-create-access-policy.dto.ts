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
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffCreateAccessPolicyDto {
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
  validFrom?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  checkInAt?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  checkOutAt?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  confirmedAt?: Date;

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
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessPolicies?: boolean;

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
  skipWarningForConflictingAccessPolicies?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidateConflictingAccessPolicies?: boolean;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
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
