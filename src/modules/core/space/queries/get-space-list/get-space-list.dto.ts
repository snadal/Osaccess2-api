import { Transform } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  COMMON_GET_LIST_ORDER_ENUM,
  COMMON_GET_LIST_SORT_ENUM,
  COMMON_GET_LIST_STATUS_ENUM,
  SPACE_ENTITY_FIELDS_ENUM,
  SPACE_ENTITY_INCLUDE_ENUM,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetSpaceListDto extends CommonGetListExtendDto {
  // === FILTERS ===

  /** Filter by space IDs */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  ids?: number[];

  /** Filter by space status */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  /** Filter by space types */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_ENTITY_TYPE_ENUM, { each: true })
  types?: SPACE_ENTITY_TYPE_ENUM[];

  // === OPTIONS ===

  /** Specify fields to include in the response */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_ENTITY_FIELDS_ENUM[];

  /** Include related entities */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SPACE_ENTITY_INCLUDE_ENUM[];


}
