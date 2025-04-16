import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsNumber, IsDate } from 'class-validator';
import {
  BLOCK_ENTITY_FIELDS_ENUM,
  BLOCK_ENTITY_INCLUDE_ENUM,
  BLOCK_ENTITY_TYPE_ENUM,
  COMMON_GET_LIST_ORDER_ENUM,
  COMMON_GET_LIST_SORT_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetBlockListDto extends CommonGetListExtendDto {

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM, { each: true })
  types?: BLOCK_ENTITY_TYPE_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  indexes?: number[];

  @IsOptional()
  @IsDate()
  search?: Date;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: BLOCK_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: BLOCK_ENTITY_INCLUDE_ENUM[];

  @IsOptional()
  @IsEnum(['true', 'false'])
  avoidNull?: 'true' | 'false';

}
