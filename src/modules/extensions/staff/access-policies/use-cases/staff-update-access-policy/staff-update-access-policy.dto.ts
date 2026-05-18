import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
} from 'class-validator';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

/** Request body for {@code PUT .../extensions/staff/access-policies/:id}. Resource id is only in the URL path, not in JSON. */
export class StaffUpdateAccessPolicyDto {
  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom?: Date;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo?: Date;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessPolicies?: boolean;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  checkInAt?: Date;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  checkOutAt?: Date;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  confirmedAt?: Date;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  deletedAt?: Date;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  userCreatorId?: number;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  userOwnerId?: number;

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  buildingIds?: number[];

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

  @ApiPropertyOptional({
    description: 'AccessPolicy type: INDIVIDUAL or ACCESS_PROFILE_BASED',
    enum: ACCESS_POLICY_ENTITY_TYPE_ENUM,
  })
  @IsOptional()
  @IsEnum(ACCESS_POLICY_ENTITY_TYPE_ENUM)
  type?: ACCESS_POLICY_ENTITY_TYPE_ENUM;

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
}
