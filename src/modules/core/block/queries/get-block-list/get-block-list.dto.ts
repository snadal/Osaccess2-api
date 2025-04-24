import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsNumber } from 'class-validator';
import {
  BLOCK_ENTITY_FIELDS_ENUM,
  BLOCK_ENTITY_INCLUDE_ENUM,
  BLOCK_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetBlockListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM, { each: true })
  types?: BLOCK_ENTITY_TYPE_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  indexes?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: BLOCK_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(BLOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: BLOCK_ENTITY_INCLUDE_ENUM[];
}
