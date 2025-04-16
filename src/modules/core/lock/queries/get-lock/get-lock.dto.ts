import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  LOCK_ENTITY_FIELDS_ENUM,
  LOCK_ENTITY_INCLUDE_ENUM,
  LOCK_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetLockDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  externalId?: number;

  @IsOptional()
  @IsEnum(LOCK_ENTITY_TYPE_ENUM)
  type?: LOCK_ENTITY_TYPE_ENUM;

  @IsOptional()
  @IsString()
  alias?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: LOCK_ENTITY_INCLUDE_ENUM[];
}
