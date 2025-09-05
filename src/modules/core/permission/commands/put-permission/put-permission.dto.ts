import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsArray,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PutPermissionDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: PERMISSION_ENTITY_TYPE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type?: PERMISSION_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  validFrom?: Date;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  validTo?: Date;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousPermissions?: boolean;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  checkIn?: Date;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  checkOut?: Date;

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
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  zoneIds?: number[];

  @ApiProperty({
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  floorIds?: number[];

  @ApiProperty({
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  spaceIds?: number[];

  @ApiProperty({
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  subSpaceIds?: number[];
}
