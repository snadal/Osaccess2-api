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

export class GetBlockDto {
  // === FILTERS ===

  /** Filter by block ID */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  id?: number;

  /** Filter by block type */
  @IsOptional()
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  type?: BLOCK_ENTITY_TYPE_ENUM;

  /** Filter by block index */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  index?: number;

  /** Filter by block status */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  /** Filter by block name */
  @IsOptional()
  @IsString()
  name?: string;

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
}
