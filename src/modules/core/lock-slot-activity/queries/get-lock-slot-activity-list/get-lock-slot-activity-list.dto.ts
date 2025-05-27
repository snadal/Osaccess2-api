import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ApiProperty } from '@nestjs/swagger';
import {
  LOCK_SLOT_ACTIVITY_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ACTIVITY_ENTITY_INCLUDE_ENUM,
  LOCK_SLOT_ACTIVITY_ENTITY_RECORD_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';

// Filter by LockSlotIds array.
// Filter by KeyIds array.
// CreatedAtStart - CreatedAtEnd.
// LockDateStart - LockDateEnd. // Important! NO use ServerDate. LockDate is UTC!

export class GetLockSlotActivityListDto extends CommonPaginationDto {
  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  lockIds?: number[];

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  lockDateStart?: Date;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  lockDateEnd?: Date;

  @ApiProperty({
    enum: LOCK_SLOT_ACTIVITY_ENTITY_RECORD_TYPE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_SLOT_ACTIVITY_ENTITY_RECORD_TYPE_ENUM, { each: true })
  recordTypes?: LOCK_SLOT_ACTIVITY_ENTITY_RECORD_TYPE_ENUM[];

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  success?: boolean;

  @IsOptional()
  @IsString()
  keyboardPwd?: string;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userId?: number;

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  keyIds?: number[];

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  lockSlotIds?: number[];

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: LOCK_SLOT_ACTIVITY_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_SLOT_ACTIVITY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_SLOT_ACTIVITY_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: LOCK_SLOT_ACTIVITY_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_SLOT_ACTIVITY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: LOCK_SLOT_ACTIVITY_ENTITY_INCLUDE_ENUM[];
}
