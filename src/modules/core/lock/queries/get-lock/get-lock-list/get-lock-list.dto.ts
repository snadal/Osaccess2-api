import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  Min,
} from 'class-validator';
import {
  LOCK_ENTITY_FIELDS_ENUM,
  LOCK_ENTITY_INCLUDE_ENUM,
  LOCK_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetLockListDto extends CommonGetListExtendDto {
  @IsOptional()
  @IsString()
  status?: string;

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
