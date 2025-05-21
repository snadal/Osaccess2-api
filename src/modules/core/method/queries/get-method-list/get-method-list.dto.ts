import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  METHOD_ENTITY_FIELDS_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetMethodListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  types?: METHOD_ENTITY_TYPE_ENUM;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(METHOD_ENTITY_FIELDS_ENUM, { each: true })
  fields?: METHOD_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(METHOD_ENTITY_INCLUDE_ENUM, { each: true })
  include?: METHOD_ENTITY_INCLUDE_ENUM[];
}
