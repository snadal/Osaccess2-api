import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import {
  BLOCK_ENTITY_FIELDS_ENUM,
  BLOCK_ENTITY_INCLUDE_ENUM,
  BLOCK_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ApiProperty } from '@nestjs/swagger';

export class GetBlockListDto extends CommonPaginationDto {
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
    enum: BLOCK_ENTITY_TYPE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM, { each: true })
  types?: BLOCK_ENTITY_TYPE_ENUM[];

  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  indexes?: number[];

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: BLOCK_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: BLOCK_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: BLOCK_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: BLOCK_ENTITY_INCLUDE_ENUM[];
}
