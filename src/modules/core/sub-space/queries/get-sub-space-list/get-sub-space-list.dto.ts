import { Transform } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  COMMON_GET_LIST_ORDER_ENUM,
  COMMON_GET_LIST_SORT_ENUM,
  COMMON_GET_LIST_STATUS_ENUM,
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

  /** Filter by subSpace status */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  /** Filter by subSpace types */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM, { each: true })
  types?: SUB_SPACE_ENTITY_TYPE_ENUM[];

  // === OPTIONS ===

  /** Specify fields to include in the response */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SUB_SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SUB_SPACE_ENTITY_FIELDS_ENUM[];

  /** Include related entities */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SUB_SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SUB_SPACE_ENTITY_INCLUDE_ENUM[];

  /** Sorting field */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_SORT_ENUM)
  sort?: COMMON_GET_LIST_SORT_ENUM;

  /** Sorting order (ascending/descending) */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_ORDER_ENUM)
  order?: COMMON_GET_LIST_ORDER_ENUM;

  /** Limit results per page (default: 10) */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  limit?: number;

  /** Page number for pagination (default: 1) */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  page?: number;
}
