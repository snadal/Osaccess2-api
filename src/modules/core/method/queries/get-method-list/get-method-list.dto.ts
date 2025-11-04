import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  METHOD_ENTITY_FIELDS_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetMethodListDto extends CommonPaginationDto {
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
    enum: METHOD_ENTITY_TYPE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  types?: METHOD_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: METHOD_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(METHOD_ENTITY_FIELDS_ENUM, { each: true })
  fields?: METHOD_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: METHOD_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(METHOD_ENTITY_INCLUDE_ENUM, { each: true })
  include?: METHOD_ENTITY_INCLUDE_ENUM[];
}
