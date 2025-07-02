import {
  IsEnum,
  IsOptional,
  IsNumber,
  IsDate,
  IsBoolean,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiProperty } from '@nestjs/swagger';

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
    enum: PERMISSION_ENTITY_TYPE_ENUM,
  })
  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type: PERMISSION_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: Date,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom: Date; // Tiempo en : Timestamp miliseconds

  @ApiProperty({
    type: Date,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo: Date; // Tiempo en : Timestamp miliseconds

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
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousPermissions?: boolean;
}
