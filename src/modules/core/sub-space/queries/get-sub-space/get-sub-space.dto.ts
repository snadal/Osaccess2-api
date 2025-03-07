import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  COMMON_GET_LIST_STATUS_ENUM,
  SUB_SPACE_ENTITY_FIELDS_ENUM,
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetSubSpaceDto {
  // === FILTERS ===

  /** Filter by subSpace ID */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  id?: number;

  /** Filter by subSpace status */
  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  /** Filter by subSpace type */
  @IsOptional()
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM)
  type?: SUB_SPACE_ENTITY_TYPE_ENUM;

  /** Filter by subSpace name */
  @IsOptional()
  @IsString()
  name?: string;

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
}
