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

export class GetMethodDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type?: METHOD_ENTITY_TYPE_ENUM;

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
