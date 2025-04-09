import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  LOCK_SLOT_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetLockSlotDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_SLOT_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_SLOT_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_SLOT_ENTITY_INCLUDE_ENUM, { each: true })
  include?: LOCK_SLOT_ENTITY_INCLUDE_ENUM[];
}
