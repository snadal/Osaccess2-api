import { Transform, Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import {
  KEY_ENTITY_FIELDS_ENUM,
  KEY_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetKeyDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type?: METHOD_ENTITY_TYPE_ENUM;

  @IsOptional()
  @IsString()
  value?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(KEY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: KEY_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(KEY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: KEY_ENTITY_INCLUDE_ENUM[];
}
