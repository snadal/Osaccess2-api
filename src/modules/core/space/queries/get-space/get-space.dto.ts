import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  SPACE_ENTITY_FIELDS_ENUM,
  SPACE_ENTITY_INCLUDE_ENUM,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetSpaceDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type?: SPACE_ENTITY_TYPE_ENUM;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SPACE_ENTITY_INCLUDE_ENUM[];
}
