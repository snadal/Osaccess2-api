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
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetLockListDto extends CommonPaginationDto {

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];


  @IsOptional()
  @IsEnum(LOCK_ENTITY_TYPE_ENUM)
  types?: LOCK_ENTITY_TYPE_ENUM;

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
