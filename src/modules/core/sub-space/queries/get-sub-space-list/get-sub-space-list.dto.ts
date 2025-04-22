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
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetSubSpaceListDto extends CommonGetListExtendDto {
  // === FILTERS ===

  /** Filter by subSpace IDs */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  ids?: number[];

  /* SpaceIds */ 
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  spaceIds?: number[];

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

}
