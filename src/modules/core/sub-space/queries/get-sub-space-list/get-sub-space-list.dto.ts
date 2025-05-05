import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  SUB_SPACE_ENTITY_FIELDS_ENUM,
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetSubSpaceListDto extends CommonPaginationDto {

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM, { each: true })
  types?: SUB_SPACE_ENTITY_TYPE_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(SUB_SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SUB_SPACE_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(SUB_SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SUB_SPACE_ENTITY_INCLUDE_ENUM[];
}
