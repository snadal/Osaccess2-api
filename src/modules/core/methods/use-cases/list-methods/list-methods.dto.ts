import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  METHOD_ENTITY_FIELDS_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { METHOD_ENTITY_TYPE_ENUM } from '../../entities/method.entity';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class ListMethodsDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    enum: METHOD_ENTITY_TYPE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(METHOD_ENTITY_TYPE_ENUM, { each: true })
  types?: METHOD_ENTITY_TYPE_ENUM[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: METHOD_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(METHOD_ENTITY_FIELDS_ENUM, { each: true })
  fields?: METHOD_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: METHOD_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(METHOD_ENTITY_INCLUDE_ENUM, { each: true })
  include?: METHOD_ENTITY_INCLUDE_ENUM[];
}
