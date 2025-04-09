import { Transform, Type } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  COMMON_GET_LIST_ORDER_ENUM,
  COMMON_GET_LIST_SORT_ENUM,
  SUB_SPACE_ENTITY_FIELDS_ENUM,
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetSubSpaceListDto {
  // === FILTERS ===

  /** Filter by subSpace IDs */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  ids?: number[];

  /** Filter by subSpace types */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM, { each: true })
  types?: SUB_SPACE_ENTITY_TYPE_ENUM[];

  // === OPTIONS ===

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SUB_SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SUB_SPACE_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SUB_SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SUB_SPACE_ENTITY_INCLUDE_ENUM[];

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_SORT_ENUM)
  sort?: COMMON_GET_LIST_SORT_ENUM;

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_ORDER_ENUM)
  order?: COMMON_GET_LIST_ORDER_ENUM;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;
}
