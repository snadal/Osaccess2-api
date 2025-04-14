import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsArray,
  IsNumber,
} from 'class-validator';
import {
  BLOCK_ENTITY_FIELDS_ENUM,
  BLOCK_ENTITY_INCLUDE_ENUM,
  BLOCK_ENTITY_TYPE_ENUM,
  COMMON_GET_LIST_STATUS_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetBlockListDto extends CommonGetListExtendDto {
  // === FILTERS ===

  /** Filter by block IDs */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  ids?: number[];

  /** Filter by block status */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  /** Filter by block types */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM, { each: true })
  types?: BLOCK_ENTITY_TYPE_ENUM[];

  /** Filter by block index IDs */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsArray()
  @IsNumber({}, { each: true })
  indexes?: number[];




  /** Search query for block name/description */
  @IsOptional()
  @IsString()
  search?: string;

  // === OPTIONS ===

  /** Specify fields to include in the response */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(BLOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: BLOCK_ENTITY_FIELDS_ENUM[];

  /** Include related entities */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(BLOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: BLOCK_ENTITY_INCLUDE_ENUM[];

  @IsOptional()
  @IsEnum(['true', 'false'])
  avoidNull?: 'true' | 'false';

}
