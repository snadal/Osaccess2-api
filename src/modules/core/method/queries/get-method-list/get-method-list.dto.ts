import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  METHOD_ENTITY_FIELDS_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetMethodListDto extends CommonGetListExtendDto {
  // === FILTERS ===

  /** Filter by method type */
  @IsOptional()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  types?: METHOD_ENTITY_TYPE_ENUM;

  /** Filter by method name */
  @IsOptional()
  @IsString()
  name?: string;

  // === OPTIONS ===

  /** Specify fields to include in the response */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(METHOD_ENTITY_FIELDS_ENUM, { each: true })
  fields?: METHOD_ENTITY_FIELDS_ENUM[];

  /** Include related entities */
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(METHOD_ENTITY_INCLUDE_ENUM, { each: true })
  include?: METHOD_ENTITY_INCLUDE_ENUM[];
}
